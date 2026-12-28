import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Headers, Inject, Param, Patch, Post, Req } from '@nestjs/common'
import { ConflictException } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../../database/database.constants'
import { Public, Roles } from '../../auth/auth.decorators'
import type { AuthenticatedRequest } from '../../auth/auth.guard'

@Controller('departments')
export class DepartmentsController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}
  @Get()
  @Public()
  list() { return this.db.query('SELECT * FROM departments ORDER BY name').then(r => r.rows) }
  @Post()
  @Roles('Admin', 'Administrator')
  async create(@Req() request: AuthenticatedRequest, @Body() b: { name: string; code: string; description?: string; status?: string }) {
    if (!b.name?.trim() || !b.code?.trim()) throw new BadRequestException('Name and code are required.')
    const r = await this.db.query(`INSERT INTO departments(name, code, description, status)
      VALUES ($1,$2,$3,$4) RETURNING *`, [b.name.trim(), b.code.trim().toUpperCase(), b.description?.trim() || '', b.status || 'ACTIVE'])
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'DEPARTMENT_CREATED','department',$2,$3)`,
      [request.authUser?.id,r.rows[0].id,{ code:b.code }])
    return r.rows[0]
  }
  @Get(':id/associated')
  async associated(@Param('id') id: string) {
    const [courses, teachers, students] = await Promise.all([
      this.db.query('SELECT id, code, title, status FROM courses WHERE department_id=$1 ORDER BY title', [id]),
      this.db.query(`SELECT DISTINCT u.id,u.display_name,u.email,u.status FROM course_teachers ct
        JOIN courses c ON c.id=ct.course_id JOIN users u ON u.id=ct.user_id
        WHERE c.department_id=$1 ORDER BY u.display_name`, [id]),
      this.db.query(`SELECT DISTINCT u.id,u.display_name,u.email,u.status FROM enrollments e
        JOIN courses c ON c.id=e.course_id JOIN users u ON u.id=e.student_id
        WHERE c.department_id=$1 ORDER BY u.display_name`, [id]),
    ])
    return { courses: courses.rows, teachers: teachers.rows, students: students.rows }
  }
  @Patch(':id')
  @Roles('Admin', 'Administrator')
  async update(@Param('id') id: string, @Req() request: AuthenticatedRequest, @Body() b: { name?: string; code?: string; description?: string; status?: string }) {
    const r = await this.db.query(`UPDATE departments SET name=COALESCE($1,name), code=COALESCE($2,code),
      description=COALESCE($3,description), status=COALESCE($4,status), updated_at=CURRENT_TIMESTAMP WHERE id=$5 RETURNING *`,
      [b.name?.trim() || null, b.code?.toUpperCase() || null, b.description?.trim() ?? null, b.status || null, id])
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'DEPARTMENT_UPDATED','department',$2,$3)`,
      [request.authUser?.id,id,{ status:b.status || null }])
    return r.rows[0]
  }
  @Delete(':id')
  @Roles('Admin', 'Administrator')
  async delete(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const linked = await this.db.query('SELECT 1 FROM courses WHERE department_id=$1 LIMIT 1', [id])
    if (linked.rows.length) throw new BadRequestException('Department cannot be deleted while courses are linked.')
    const r = await this.db.query('DELETE FROM departments WHERE id=$1 RETURNING id', [id])
    if (!r.rows[0]) throw new BadRequestException('Department not found.')
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'DEPARTMENT_DELETED','department',$2,'{}')`,
      [request.authUser?.id,id])
    return { deleted: true, id: r.rows[0].id }
  }
}

@Controller('semesters')
export class SemestersController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}
  @Get()
  @Public()
  list() { return this.db.query('SELECT * FROM semesters ORDER BY starts_on DESC').then(r => r.rows) }
  @Post()
  @Roles('Admin', 'Administrator')
  async create(@Req() request: AuthenticatedRequest, @Body() b: { name: string; startsOn: string; endsOn: string; academicYear?: string; semesterNumber?: number; enrollmentDeadline?: string; status?: string }) {
    if (!b.name?.trim() || !b.startsOn || !b.endsOn) throw new BadRequestException('Name, start date, and end date are required.')
    if (b.endsOn <= b.startsOn) throw new BadRequestException('End date must be after start date.')
    const r = await this.db.query(`INSERT INTO semesters(name, starts_on, ends_on, academic_year, semester_number, enrollment_deadline, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [b.name.trim(), b.startsOn, b.endsOn, b.academicYear?.trim() || null, b.semesterNumber || null, b.enrollmentDeadline || null, b.status || 'ACTIVE'])
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'SEMESTER_CREATED','semester',$2,$3)`,
      [request.authUser?.id,r.rows[0].id,{ status:b.status || 'ACTIVE' }])
    return r.rows[0]
  }
  @Patch(':id')
  @Roles('Admin', 'Administrator')
  async update(@Param('id') id: string, @Req() request: AuthenticatedRequest, @Body() b: { name?: string; startsOn?: string; endsOn?: string; academicYear?: string; semesterNumber?: number; enrollmentDeadline?: string; status?: string }) {
    const r = await this.db.query(`UPDATE semesters SET name=COALESCE($1,name), starts_on=COALESCE($2,starts_on),
      ends_on=COALESCE($3,ends_on), academic_year=COALESCE($4,academic_year), semester_number=COALESCE($5,semester_number),
      enrollment_deadline=COALESCE($6,enrollment_deadline), status=COALESCE($7,status), updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *`,
      [b.name?.trim() || null, b.startsOn || null, b.endsOn || null, b.academicYear?.trim() || null, b.semesterNumber || null, b.enrollmentDeadline || null, b.status || null, id])
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'SEMESTER_UPDATED','semester',$2,$3)`,
      [request.authUser?.id,id,{ status:b.status || null }])
    return r.rows[0]
  }
  @Delete(':id')
  @Roles('Admin', 'Administrator')
  async delete(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const linked = await this.db.query('SELECT 1 FROM courses WHERE semester_id=$1 LIMIT 1', [id])
    if (linked.rows.length) throw new BadRequestException('Semester cannot be deleted while courses are linked.')
    const r = await this.db.query('DELETE FROM semesters WHERE id=$1 RETURNING id', [id])
    if (!r.rows[0]) throw new BadRequestException('Semester not found.')
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'SEMESTER_DELETED','semester',$2,'{}')`,
      [request.authUser?.id,id])
    return { deleted: true, id: r.rows[0].id }
  }
}

@Controller('courses')
export class CoursesController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  @Get('offerings')
  @Roles('Admin', 'Administrator', 'Teacher', 'Student')
  async listOfferings(@Req() request: AuthenticatedRequest) {
    const roles = request.authUser?.roles || []
    const isAdmin = roles.some(role => /^(Admin|Administrator)$/i.test(role))
    const isTeacher = roles.some(role => /^Teacher$/i.test(role))

    if (isTeacher && !isAdmin) {
      return this.db.query(`
        SELECT c.*, d.name AS department_name, s.name AS semester_name,
          s.starts_on,s.ends_on,s.status AS semester_status,
          s.enrollment_deadline,
          c.capacity,
          (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count,
          true AS is_assigned
        FROM course_teachers ct
        JOIN courses c ON c.id=ct.course_id
        JOIN departments d ON d.id=c.department_id
        JOIN semesters s ON s.id=c.semester_id
        WHERE ct.user_id=$1
        ORDER BY s.starts_on DESC,c.code`, [request.authUser?.id]).then(r => r.rows)
    }
    if (roles.some(role => /^Student$/i.test(role)) && !isAdmin) {
      return this.db.query(`
        SELECT c.*, d.name AS department_name, s.name AS semester_name,
          s.starts_on,s.ends_on,s.status AS semester_status,
          s.enrollment_deadline,c.capacity,
          e.status AS enrollment_status,e.created_at AS enrollment_created_at
        FROM enrollments e
        JOIN courses c ON c.id=e.course_id
        JOIN departments d ON d.id=c.department_id
        JOIN semesters s ON s.id=c.semester_id
        WHERE e.student_id=$1
        ORDER BY s.starts_on DESC,c.code`, [request.authUser?.id]).then(r => r.rows)
    }
    return this.db.query(`
      SELECT c.*, d.name AS department_name, s.name AS semester_name,
        s.starts_on,s.ends_on,s.status AS semester_status,
        s.enrollment_deadline,c.capacity,
        (SELECT count(*)::int FROM course_teachers ct WHERE ct.course_id=c.id) AS teacher_count,
        (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count
      FROM courses c
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      ORDER BY s.starts_on DESC,c.code`).then(r => r.rows)
  }

  @Get('my-enrollments')
  @Roles('Student')
  async myEnrollments(@Req() request: AuthenticatedRequest) {
    return this.db.query(`
      SELECT e.id,e.status,e.created_at,e.updated_at,
        c.id AS course_id,c.code,c.title,c.description,c.status AS course_status,
        d.name AS department_name,s.name AS semester_name,s.starts_on,s.ends_on
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      WHERE e.student_id=$1
      ORDER BY e.created_at DESC`, [request.authUser?.id]).then(r => r.rows)
  }
  private async requireAdministrator(userId?: string) {
    if (!userId) throw new ForbiddenException('Administrator access is required.')
    const result = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator')`, [userId])
    if (!result.rows.length) throw new ForbiddenException('Administrator access is required.')
  }
  @Get()
  @Public()
  list() { return this.db.query(`SELECT c.*, d.name AS department_name, s.name AS semester_name,
    s.enrollment_deadline,
    (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count
    FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
    WHERE c.status='ACTIVE' AND d.status='ACTIVE' AND s.status='ACTIVE'
    ORDER BY c.title`).then(r => r.rows) }
  @Get(':courseId')
  @Public()
  find(@Param('courseId') id: string) {
    return this.db.query('SELECT c.*, d.name AS department_name, s.name AS semester_name FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id WHERE c.id=$1', [id]).then(r => r.rows[0])
  }
  @Post()
  @Roles('Admin', 'Administrator')
  async create(@Req() request: AuthenticatedRequest, @Body() b: { departmentId: string; semesterId: string; code: string; title: string; description?: string; capacity?: number }) {
    if (!b.departmentId || !b.semesterId || !b.code?.trim() || !b.title?.trim()) throw new BadRequestException('Department, semester, code, and title are required.')
    const capacity = b.capacity === undefined ? 60 : Number(b.capacity)
    if (!Number.isInteger(capacity) || capacity <= 0) throw new BadRequestException('Course capacity must be a positive whole number.')
    const r = await this.db.query(`INSERT INTO courses(department_id, semester_id, code, title, description, capacity)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [b.departmentId, b.semesterId, b.code.trim().toUpperCase(), b.title.trim(), b.description || '', capacity])
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'COURSE_CREATED','course',$2,$3)`,
      [request.authUser?.id,r.rows[0].id,{ code:b.code }])
    return r.rows[0]
  }
  @Patch(':courseId')
  @Roles('Admin', 'Administrator')
  async update(@Param('courseId') id: string, @Req() request: AuthenticatedRequest, @Body() b: { departmentId?: string; semesterId?: string; code?: string; title?: string; description?: string; status?: string; capacity?: number }) {
    if (b.capacity !== undefined) {
      const capacity = Number(b.capacity)
      if (!Number.isInteger(capacity) || capacity <= 0) throw new BadRequestException('Course capacity must be a positive whole number.')
    }
    const r = await this.db.query(`UPDATE courses SET code=COALESCE($1,code), title=COALESCE($2,title),
      description=COALESCE($3,description), status=COALESCE($4,status),
      department_id=COALESCE($5,department_id), semester_id=COALESCE($6,semester_id),
      capacity=COALESCE($7,capacity),
      updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *`, [b.code?.trim().toUpperCase(), b.title, b.description, b.status, b.departmentId, b.semesterId, b.capacity === undefined ? null : Number(b.capacity), id])
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'COURSE_UPDATED','course',$2,$3)`,
      [request.authUser?.id,id,{ status:b.status || null }])
    return r.rows[0]
  }
  @Delete(':courseId')
  @Roles('Admin', 'Administrator')
  async delete(@Param('courseId') id: string, @Req() request: AuthenticatedRequest) {
    const linked = await this.db.query(
      `SELECT 1 FROM enrollments WHERE course_id=$1 LIMIT 1`,
      [id],
    )
    if (linked.rows.length) throw new BadRequestException('Course cannot be deleted while student enrollments exist.')
    const r = await this.db.query('DELETE FROM courses WHERE id=$1 RETURNING id', [id])
    if (!r.rows[0]) throw new BadRequestException('Course not found.')
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'COURSE_DELETED','course',$2,'{}')`,
      [request.authUser?.id,id])
    return { deleted: true, id: r.rows[0].id }
  }
  @Post(':courseId/teachers')
  @Roles('Admin', 'Administrator')
  async assignTeacher(@Param('courseId') courseId: string, @Headers('x-user-id') userId: string | undefined, @Body() b: { userId: string }) {
    if (!b.userId) throw new BadRequestException('Select an account to assign.')
    const course = await this.db.query(`
      SELECT c.id,c.department_id,c.status,d.status AS department_status,s.status AS semester_status
      FROM courses c
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      WHERE c.id=$1`, [courseId])
    if (!course.rows.length) throw new BadRequestException('Course not found.')
    if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
      throw new BadRequestException('The course, department, or semester is not active.')
    }
    const account = await this.db.query(`
      SELECT u.status FROM users u
      JOIN user_roles ur ON ur.user_id=u.id
      JOIN roles r ON r.id=ur.role_id
      WHERE u.id=$1 AND r.name='Teacher'`, [b.userId])
    if (!account.rows.length) throw new BadRequestException('The selected account is not a Teacher.')
    if (account.rows[0].status !== 'ACTIVE') throw new BadRequestException('The selected Teacher account is inactive.')
    const eligible = await this.db.query(`
      SELECT 1 FROM courses c
      JOIN teacher_department_requests tdr ON tdr.department_id=c.department_id AND tdr.status='APPROVED'
      JOIN user_roles ur ON ur.user_id=tdr.teacher_id
      JOIN roles r ON r.id=ur.role_id AND r.name='Teacher'
      WHERE c.id=$1 AND tdr.teacher_id=$2`, [courseId, b.userId])
    const legacyTeacher = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name='Teacher'
        AND NOT EXISTS (SELECT 1 FROM teacher_department_requests tdr WHERE tdr.teacher_id=$1)`, [b.userId])
    const administrator = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator')`, [b.userId])
    if (!eligible.rows.length && !legacyTeacher.rows.length && !administrator.rows.length) throw new BadRequestException('Teacher must be approved for this course department.')
    await this.db.query('INSERT INTO course_teachers(course_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [courseId, b.userId])
    return { courseId, userId: b.userId }
  }
  @Delete(':courseId/teachers/:teacherId')
  @Roles('Admin', 'Administrator')
  async unassignTeacher(@Param('courseId') courseId: string, @Param('teacherId') teacherId: string, @Headers('x-user-id') userId?: string) {
    await this.requireAdministrator(userId)
    await this.db.query('DELETE FROM course_teachers WHERE course_id=$1 AND user_id=$2', [courseId, teacherId])
    return { courseId, teacherId }
  }
  @Get(':courseId/teachers') listTeachers(@Param('courseId') courseId: string) {
    return this.db.query(`SELECT u.* FROM course_teachers ct JOIN users u ON u.id=ct.user_id WHERE ct.course_id=$1`, [courseId]).then(r => r.rows)
  }
  @Post(':courseId/enrollments')
  @Roles('Admin', 'Administrator', 'Student')
  async enroll(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest, @Body() b: { studentId?: string }) {
    const studentId = request.authUser?.roles?.some(role => /^Student$/i.test(role))
      ? request.authUser.id
      : b.studentId
    if (!studentId) throw new BadRequestException('Select a student.')
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const student = await client.query(`
        SELECT u.id,u.status FROM users u
        JOIN user_roles ur ON ur.user_id=u.id
        JOIN roles r ON r.id=ur.role_id
        WHERE u.id=$1 AND r.name='Student'`, [studentId])
      if (!student.rows.length) throw new BadRequestException('The selected account is not a Student.')
      if (student.rows[0].status !== 'ACTIVE') throw new BadRequestException('The selected Student account is inactive.')
      const course = await client.query(`
        SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline
        FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
        WHERE c.id=$1 FOR UPDATE OF c`, [courseId])
      if (!course.rows.length) throw new BadRequestException('Course not found.')
      if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
        throw new BadRequestException('The course, department, or semester is not active.')
      }
      if (course.rows[0].enrollment_deadline) {
        const deadlineEnd = new Date(`${String(course.rows[0].enrollment_deadline).slice(0, 10)}T23:59:59.999Z`)
        if (new Date() > deadlineEnd) throw new ConflictException('The enrollment deadline has passed.')
      }
      const existing = await client.query(
        `SELECT status FROM enrollments WHERE course_id=$1 AND student_id=$2`,
        [courseId, studentId],
      )
      if (!existing.rows.length || existing.rows[0].status !== 'ACTIVE') {
        const enrolled = await client.query(
          `SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`,
          [courseId],
        )
        if (Number(enrolled.rows[0].count) >= Number(course.rows[0].capacity)) {
          throw new ConflictException('This course has reached its enrollment capacity.')
        }
      }
      const r = await client.query(`
        INSERT INTO enrollments(course_id,student_id,status)
        VALUES ($1,$2,'ACTIVE')
        ON CONFLICT (course_id,student_id) DO UPDATE
        SET status='ACTIVE',updated_at=CURRENT_TIMESTAMP
        RETURNING *`, [courseId, studentId])
      await client.query('COMMIT')
      return r.rows[0]
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
  @Get(':courseId/enrollments')
  @Roles('Admin', 'Administrator', 'Teacher')
  listEnrollments(@Param('courseId') courseId: string) {
    return this.db.query(`SELECT e.*, u.email,u.display_name FROM enrollments e JOIN users u ON u.id=e.student_id WHERE e.course_id=$1`, [courseId]).then(r => r.rows)
  }

  @Patch(':courseId/enrollments/me')
  @Roles('Student')
  async withdraw(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest) {
    const r = await this.db.query(`
      UPDATE enrollments SET status='WITHDRAWN',updated_at=CURRENT_TIMESTAMP
      WHERE course_id=$1 AND student_id=$2
      RETURNING *`, [courseId, request.authUser?.id])
    if (!r.rows[0]) throw new BadRequestException('Enrollment not found.')
    return r.rows[0]
  }

  @Post(':courseId/waitlist')
  @Roles('Student')
  async joinWaitlist(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest) {
    const course = await this.db.query(`
      SELECT c.id,c.capacity,c.status,d.status AS department_status,s.status AS semester_status
      FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
      WHERE c.id=$1`, [courseId])
    if (!course.rows[0]) throw new BadRequestException('Course not found.')
    if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
      throw new BadRequestException('The course, department, or semester is not active.')
    }
    const count = await this.db.query(`SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`, [courseId])
    if (Number(count.rows[0].count) < Number(course.rows[0].capacity)) {
      throw new BadRequestException('This course is not full.')
    }
    const r = await this.db.query(`
      INSERT INTO course_waitlist(course_id,student_id,status)
      VALUES ($1,$2,'PENDING')
      ON CONFLICT(course_id,student_id) DO UPDATE SET status='PENDING',updated_at=CURRENT_TIMESTAMP
      RETURNING *`, [courseId, request.authUser?.id])
    return r.rows[0]
  }

  @Delete(':courseId/waitlist/me')
  @Roles('Student')
  async leaveWaitlist(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest) {
    const r = await this.db.query(`
      UPDATE course_waitlist SET status='CANCELLED',updated_at=CURRENT_TIMESTAMP
      WHERE course_id=$1 AND student_id=$2 AND status='PENDING'
      RETURNING *`, [courseId, request.authUser?.id])
    if (!r.rows[0]) throw new BadRequestException('Waitlist entry not found.')
    return r.rows[0]
  }

  @Get('waitlist/me')
  @Roles('Student')
  async myWaitlist(@Req() request: AuthenticatedRequest) {
    return this.db.query(`
      SELECT w.*,c.code,c.title,d.name AS department_name,s.name AS semester_name
      FROM course_waitlist w
      JOIN courses c ON c.id=w.course_id
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      WHERE w.student_id=$1 AND w.status='PENDING'
      ORDER BY w.created_at`, [request.authUser?.id]).then(r => r.rows)
  }
}
