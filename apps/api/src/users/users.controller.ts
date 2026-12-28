import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Headers, Inject, Param, Patch, Post, Req } from '@nestjs/common'
import { ConflictException } from '@nestjs/common'
import bcrypt from 'bcryptjs'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../database/database.constants'
import { Roles } from '../auth/auth.decorators'
import type { AuthenticatedRequest } from '../auth/auth.guard'

@Controller('users')
export class UsersController {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  @Get('profile/me')
  @Roles('Student')
  async myProfile(@Req() request: AuthenticatedRequest) {
    const [profile,enrollment] = await Promise.all([
      this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,u.registration_number,u.created_at,u.updated_at,
        se.student_id,se.first_name,se.last_name,se.department,se.program,se.enrollment_year,se.selected_course
        FROM users u LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email
        WHERE u.id=$1 LIMIT 1`, [request.authUser?.id]),
      this.pool.query(`SELECT c.id,c.code,c.title,c.status,d.name AS department_name,s.name AS semester_name,e.status AS enrollment_status
        FROM enrollments e JOIN courses c ON c.id=e.course_id
        LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id
        WHERE e.student_id=$1 ORDER BY e.created_at DESC`, [request.authUser?.id]),
    ])
    if (!profile.rows[0]) throw new BadRequestException('Student profile not found.')
    return { profile: profile.rows[0], enrollments: enrollment.rows }
  }

  private async requireAdministrator(userId?: string) {
    if (!userId) throw new ForbiddenException('Administrator access is required.')
    const result = await this.pool.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name='Admin'`, [userId])
    if (!result.rows.length) throw new ForbiddenException('Administrator access is required.')
  }

  private async requireStaff(userId?: string) {
    if (!userId) throw new ForbiddenException('Administrator or Teacher access is required.')
    const result = await this.pool.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator', 'Teacher')`, [userId])
    if (!result.rows.length) throw new ForbiddenException('Administrator or Teacher access is required.')
  }

  @Get('students')
  @Roles('Admin', 'Administrator', 'Teacher')
  async getStudents() {
    const result = await this.pool.query(
      `SELECT u.id, u.email, u.display_name AS "displayName", u.status,
              u.created_at AS "createdAt", COALESCE(u.registration_number,se.student_id) AS "registrationNumber",
              se.department, se.program
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email
       WHERE r.name = 'Student'
       ORDER BY u.created_at DESC`,
    )
    return result.rows
  }

  @Get('students/:id/profile')
  @Roles('Admin', 'Administrator', 'Teacher')
  async getStudentProfile(@Param('id') id: string) {
    const [profile, enrollments, results, attendance] = await Promise.all([
      this.pool.query(`
        SELECT u.id,u.email,u.display_name,u.status,u.created_at,u.updated_at,
          se.student_id,se.first_name,se.last_name,se.department,se.program,se.enrollment_year,
          se.selected_course,se.status AS enrollment_status
        FROM users u
        LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email
        WHERE u.id=$1 LIMIT 1`, [id]),
      this.pool.query(`SELECT c.id,c.code,c.title,c.status AS course_status,e.status,e.created_at,e.updated_at
        FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=$1 ORDER BY e.created_at DESC`, [id]),
      this.pool.query(`SELECT r.*,c.code,c.title FROM results r JOIN courses c ON c.id=r.course_id
        WHERE r.student_id=$1 AND r.published_at IS NOT NULL ORDER BY r.published_at DESC`, [id]),
      this.pool.query(`SELECT ar.status,count(*)::int AS count FROM attendance_records ar
        WHERE ar.student_id=$1 GROUP BY ar.status`, [id]),
    ])
    if (!profile.rows[0]) throw new BadRequestException('Student not found.')
    return { profile: profile.rows[0], enrollments: enrollments.rows, results: results.rows, attendance: attendance.rows }
  }

  @Get(':id/profile')
  @Roles('Admin', 'Administrator')
  async getTeacherProfile(@Param('id') id: string) {
    const [profile, courses] = await Promise.all([
      this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,u.registration_number,u.created_at,u.updated_at
        FROM users u WHERE u.id=$1 LIMIT 1`, [id]),
      this.pool.query(`SELECT c.id,c.code,c.title,d.name AS department_name,s.name AS semester_name
        FROM course_teachers ct JOIN courses c ON c.id=ct.course_id
        LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id
        WHERE ct.user_id=$1 ORDER BY c.title`, [id]),
    ])
    if (!profile.rows[0]) throw new BadRequestException('User not found.')
    return { ...profile.rows[0], courses: courses.rows }
  }

  @Get('enrollments')
  @Roles('Admin', 'Administrator', 'Teacher')
  async getEnrollments(@Headers('x-user-id') userId?: string) {
    await this.requireStaff(userId)
    const result = await this.pool.query(`
      SELECT * FROM student_enrollments ORDER BY created_at DESC`)
    return result.rows
  }

  @Get('teacher-department-requests')
  async getTeacherDepartmentRequests(@Headers('x-user-id') userId?: string) {
    await this.requireAdministrator(userId)
    const result = await this.pool.query(`
      SELECT tdr.id, tdr.status, tdr.created_at AS "createdAt",
             u.id AS "teacherId", u.display_name AS "teacherName", u.email AS "teacherEmail",
             d.id AS "departmentId", d.name AS "departmentName"
      FROM teacher_department_requests tdr
      JOIN users u ON u.id=tdr.teacher_id
      JOIN departments d ON d.id=tdr.department_id
      ORDER BY tdr.created_at DESC`)
    return result.rows
  }

  @Patch('teacher-department-requests/:id')
  async reviewTeacherDepartmentRequest(@Param('id') id: string, @Headers('x-user-id') userId: string | undefined, @Body() body: { status?: string }) {
    await this.requireAdministrator(userId)
    if (!['APPROVED', 'REJECTED'].includes(body.status || '')) throw new BadRequestException('Status must be APPROVED or REJECTED.')
    const result = await this.pool.query(`
      UPDATE teacher_department_requests SET status=$1, reviewed_by=$2, reviewed_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
      WHERE id=$3 RETURNING *`, [body.status, userId, id])
    if (!result.rows[0]) throw new BadRequestException('Department request not found.')
    return result.rows[0]
  }

  @Post('enrollments')
  @Roles('Admin', 'Administrator', 'Student')
  async createEnrollment(@Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    const required = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender',
      'nationality', 'address', 'city', 'state', 'postalCode', 'country', 'department', 'program', 'selectedCourse',
      'enrollmentYear', 'guardianName', 'guardianPhone', 'guardianRelation', 'previousSchool',
      'previousQualification', 'emergencyContact', 'emergencyPhone']
    const missing = required.filter(field => body[field] === undefined || String(body[field]).trim() === '')
    if (missing.length) throw new BadRequestException(`Missing required fields: ${missing.join(', ')}`)

    const roles = request.authUser?.roles || []
    const isStudent = roles.some(role => /^Student$/i.test(role))
    const userId = isStudent ? request.authUser?.id : body.userId
    if (isStudent && !userId) throw new ForbiddenException('Student account could not be verified.')
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      const account = await client.query(`
        SELECT u.id,u.status,u.registration_number FROM users u
        JOIN user_roles ur ON ur.user_id=u.id
        JOIN roles r ON r.id=ur.role_id
        WHERE u.id=$1 AND r.name='Student'`, [userId])
      if (!account.rows[0]) throw new ForbiddenException('Verified Student account is required.')
      if (account.rows[0].status !== 'ACTIVE') throw new ForbiddenException('The Student account is inactive.')
      const registrationNumber = String(body.studentId || '').trim() || account.rows[0].registration_number ||
        `UL-${new Date().getFullYear()}-${String(account.rows[0].id).slice(0, 8).toUpperCase()}`

      const course = body.courseId
        ? await client.query(`SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline
          FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
          WHERE c.id=$1 FOR UPDATE OF c`, [body.courseId])
        : await client.query(`SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline
          FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
          WHERE c.title=$1 OR c.code=$1 LIMIT 1`, [body.selectedCourse])
      if (!course.rows[0]) throw new BadRequestException('Selected course not found.')
      if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
        throw new BadRequestException('The course, department, or semester is not active.')
      }
      if (course.rows[0].enrollment_deadline) {
        const deadlineEnd = new Date(`${String(course.rows[0].enrollment_deadline).slice(0, 10)}T23:59:59.999Z`)
        if (new Date() > deadlineEnd) throw new ConflictException('The enrollment deadline has passed.')
      }
      const existing = await client.query(
        `SELECT status FROM enrollments WHERE course_id=$1 AND student_id=$2`,
        [course.rows[0].id, userId],
      )
      if (!existing.rows.length || existing.rows[0].status !== 'ACTIVE') {
        const activeCount = await client.query(
          `SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`,
          [course.rows[0].id],
        )
        if (Number(activeCount.rows[0].count) >= Number(course.rows[0].capacity)) {
          throw new ConflictException('This course has reached its enrollment capacity.')
        }
      }

      const result = await client.query(`
        INSERT INTO student_enrollments (
          user_id, student_id, first_name, last_name, email, phone, date_of_birth, gender, nationality,
          address, city, state, postal_code, country, department, program, selected_course, enrollment_year, enrollment_type,
          guardian_name, guardian_phone, guardian_relation, previous_school, previous_qualification,
          emergency_contact, emergency_phone, medical_information
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
        RETURNING *`,
        [userId, registrationNumber, body.firstName, body.lastName, body.email, body.phone,
          body.dateOfBirth, body.gender, body.nationality, body.address, body.city, body.state, body.postalCode,
          body.country, body.department, body.program, body.selectedCourse, body.enrollmentYear, body.enrollmentType || 'Undergraduate',
          body.guardianName, body.guardianPhone, body.guardianRelation, body.previousSchool,
          body.previousQualification, body.emergencyContact, body.emergencyPhone, body.medicalInformation || ''])
      await client.query(`
        INSERT INTO enrollments(course_id,student_id,status)
        VALUES ($1,$2,'ACTIVE')
        ON CONFLICT (course_id,student_id) DO UPDATE SET status='ACTIVE',updated_at=CURRENT_TIMESTAMP`,
        [course.rows[0].id, userId])
      await client.query(
        'UPDATE users SET registration_number=COALESCE(registration_number,$1),updated_at=CURRENT_TIMESTAMP WHERE id=$2',
        [registrationNumber, userId],
      )
      await client.query('COMMIT')
      return result.rows[0]
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }

  @Patch('enrollments/:id')
  @Roles('Admin', 'Administrator', 'Student')
  async updateEnrollment(@Param('id') id: string, @Req() request: AuthenticatedRequest, @Body() body: Record<string, unknown>) {
    const roles = request.authUser?.roles || []
    const isStudent = roles.some(role => /^Student$/i.test(role))
    if (isStudent) {
      const owned = await this.pool.query('SELECT id FROM student_enrollments WHERE id=$1 AND user_id=$2', [id, request.authUser?.id])
      if (!owned.rows[0]) throw new ForbiddenException('You can only update your own enrollment.')
    }
    const fields: Record<string, string> = {
      studentId: 'student_id', firstName: 'first_name', lastName: 'last_name', email: 'email',
      phone: 'phone', dateOfBirth: 'date_of_birth', gender: 'gender', nationality: 'nationality',
      address: 'address', city: 'city', state: 'state', postalCode: 'postal_code', country: 'country',
      department: 'department', program: 'program', selectedCourse: 'selected_course', enrollmentYear: 'enrollment_year',
      enrollmentType: 'enrollment_type', guardianName: 'guardian_name', guardianPhone: 'guardian_phone',
      guardianRelation: 'guardian_relation', previousSchool: 'previous_school',
      previousQualification: 'previous_qualification', emergencyContact: 'emergency_contact',
      emergencyPhone: 'emergency_phone', medicalInformation: 'medical_information', status: 'status',
    }
    const entries = Object.entries(fields).filter(([key]) => key in body)
    if (!entries.length) throw new BadRequestException('No enrollment fields supplied.')
    const assignments = entries.map(([, column], index) => `${column}=$${index + 1}`)
    const values = entries.map(([key]) => body[key])
    const result = await this.pool.query(
      `UPDATE student_enrollments SET ${assignments.join(', ')}, updated_at=CURRENT_TIMESTAMP
       WHERE id=$${values.length + 1} RETURNING *`, [...values, id])
    if (body.studentId && result.rows[0]?.user_id) {
      await this.pool.query(
        `UPDATE users SET registration_number=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2`,
        [body.studentId, result.rows[0].user_id],
      )
    }
    return result.rows[0]
  }

  @Delete('enrollments/:id')
  @Roles('Admin', 'Administrator')
  async deleteEnrollment(@Param('id') id: string, @Headers('x-user-id') userId?: string) {
    await this.requireAdministrator(userId)
    const result = await this.pool.query('DELETE FROM student_enrollments WHERE id=$1 RETURNING id', [id])
    if (!result.rows[0]) throw new BadRequestException('Enrollment not found.')
    return { deleted: true, id: result.rows[0].id }
  }

  @Get('database/models')
  async getDatabaseModels() {
    const tables = await this.pool.query(`
      SELECT tablename AS name
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename`)
    const models: Array<{ name: string; count: number }> = []
    for (const { name } of tables.rows) {
      if (!/^[a-z_][a-z0-9_]*$/i.test(name)) continue
      const count = await this.pool.query(`SELECT count(*)::int AS count FROM "${name}"`)
      models.push({ name, count: count.rows[0].count })
    }
    return { database: 'unilearn', models }
  }

  @Get()
  getUsers() {
    return this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,u.created_at,
      COALESCE(array_agg(r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::text[]) AS roles
      FROM users u LEFT JOIN user_roles ur ON ur.user_id=u.id LEFT JOIN roles r ON r.id=ur.role_id
      GROUP BY u.id ORDER BY u.created_at DESC`).then(r => r.rows)
  }

  @Post()
  @Roles('Admin', 'Administrator')
  async createUser(@Req() request: AuthenticatedRequest, @Body() body: { email?: string; displayName?: string; password?: string; role?: string }) {
    if (!body.email?.trim() || !body.displayName?.trim() || !body.password || !body.role?.trim()) throw new BadRequestException('Email, display name, password, and role are required.')
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      const passwordHash = await bcrypt.hash(body.password, 12)
      let registrationNumber: string | null = null
      if (body.role === 'Student') {
        const sequence = await client.query(`SELECT nextval('student_registration_seq')::bigint AS number`)
        registrationNumber = `UL-${new Date().getFullYear()}-${String(Number(sequence.rows[0].number)).padStart(5, '0')}`
      }
      const user = await client.query(`INSERT INTO users(email,password_hash,display_name,status,registration_number) VALUES ($1,$2,$3,'ACTIVE',$4) RETURNING id,email,display_name,status,registration_number,created_at`, [body.email.trim().toLowerCase(),passwordHash,body.displayName.trim(),registrationNumber])
      const role = await client.query('SELECT id FROM roles WHERE name=$1', [body.role])
      if (!role.rows[0]) throw new BadRequestException('Role does not exist.')
      await client.query('INSERT INTO user_roles(user_id,role_id) VALUES ($1,$2)', [user.rows[0].id,role.rows[0].id])
      await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'USER_CREATED','user',$2,$3)`,
        [request.authUser?.id,user.rows[0].id,{ role:body.role }])
      await client.query('COMMIT')
      return user.rows[0]
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }

  @Patch(':id')
  async updateUser(@Param('id') id: string, @Req() request: AuthenticatedRequest, @Body() body: { displayName?: string; email?: string; status?: string; password?: string }) {
    await this.requireAdministrator(request.authUser?.id)
    let passwordHash: string | null = null
    if (body.password) passwordHash = await bcrypt.hash(body.password, 12)
    const result = await this.pool.query(`UPDATE users SET display_name=COALESCE($1,display_name),
      email=COALESCE($2,email), status=COALESCE($3,status),
      password_hash=COALESCE($4,password_hash), updated_at=CURRENT_TIMESTAMP WHERE id=$5
      RETURNING id,email,display_name,status,created_at,updated_at`,
      [body.displayName || null,body.email?.trim().toLowerCase() || null,body.status || null,passwordHash,id])
    await this.pool.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'USER_UPDATED','user',$2,$3)`,
      [request.authUser?.id,id,{ status:body.status || null }])
    return result.rows[0]
  }
}
