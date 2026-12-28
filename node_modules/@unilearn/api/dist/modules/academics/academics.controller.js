"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesController = exports.SemestersController = exports.DepartmentsController = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let DepartmentsController = class DepartmentsController {
    db;
    constructor(db) {
        this.db = db;
    }
    list() { return this.db.query('SELECT * FROM departments ORDER BY name').then(r => r.rows); }
    async create(request, b) {
        if (!b.name?.trim() || !b.code?.trim())
            throw new common_1.BadRequestException('Name and code are required.');
        const r = await this.db.query(`INSERT INTO departments(name, code, description, status)
      VALUES ($1,$2,$3,$4) RETURNING *`, [b.name.trim(), b.code.trim().toUpperCase(), b.description?.trim() || '', b.status || 'ACTIVE']);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'DEPARTMENT_CREATED','department',$2,$3)`, [request.authUser?.id, r.rows[0].id, { code: b.code }]);
        return r.rows[0];
    }
    async associated(id) {
        const [courses, teachers, students] = await Promise.all([
            this.db.query('SELECT id, code, title, status FROM courses WHERE department_id=$1 ORDER BY title', [id]),
            this.db.query(`SELECT DISTINCT u.id,u.display_name,u.email,u.status FROM course_teachers ct
        JOIN courses c ON c.id=ct.course_id JOIN users u ON u.id=ct.user_id
        WHERE c.department_id=$1 ORDER BY u.display_name`, [id]),
            this.db.query(`SELECT DISTINCT u.id,u.display_name,u.email,u.status FROM enrollments e
        JOIN courses c ON c.id=e.course_id JOIN users u ON u.id=e.student_id
        WHERE c.department_id=$1 ORDER BY u.display_name`, [id]),
        ]);
        return { courses: courses.rows, teachers: teachers.rows, students: students.rows };
    }
    async update(id, request, b) {
        const r = await this.db.query(`UPDATE departments SET name=COALESCE($1,name), code=COALESCE($2,code),
      description=COALESCE($3,description), status=COALESCE($4,status), updated_at=CURRENT_TIMESTAMP WHERE id=$5 RETURNING *`, [b.name?.trim() || null, b.code?.toUpperCase() || null, b.description?.trim() ?? null, b.status || null, id]);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'DEPARTMENT_UPDATED','department',$2,$3)`, [request.authUser?.id, id, { status: b.status || null }]);
        return r.rows[0];
    }
    async delete(id, request) {
        const linked = await this.db.query('SELECT 1 FROM courses WHERE department_id=$1 LIMIT 1', [id]);
        if (linked.rows.length)
            throw new common_1.BadRequestException('Department cannot be deleted while courses are linked.');
        const r = await this.db.query('DELETE FROM departments WHERE id=$1 RETURNING id', [id]);
        if (!r.rows[0])
            throw new common_1.BadRequestException('Department not found.');
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'DEPARTMENT_DELETED','department',$2,'{}')`, [request.authUser?.id, id]);
        return { deleted: true, id: r.rows[0].id };
    }
};
exports.DepartmentsController = DepartmentsController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DepartmentsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id/associated'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "associated", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DepartmentsController.prototype, "delete", null);
exports.DepartmentsController = DepartmentsController = __decorate([
    (0, common_1.Controller)('departments'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], DepartmentsController);
let SemestersController = class SemestersController {
    db;
    constructor(db) {
        this.db = db;
    }
    list() { return this.db.query('SELECT * FROM semesters ORDER BY starts_on DESC').then(r => r.rows); }
    async create(request, b) {
        if (!b.name?.trim() || !b.startsOn || !b.endsOn)
            throw new common_1.BadRequestException('Name, start date, and end date are required.');
        if (b.endsOn <= b.startsOn)
            throw new common_1.BadRequestException('End date must be after start date.');
        const r = await this.db.query(`INSERT INTO semesters(name, starts_on, ends_on, academic_year, semester_number, enrollment_deadline, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [b.name.trim(), b.startsOn, b.endsOn, b.academicYear?.trim() || null, b.semesterNumber || null, b.enrollmentDeadline || null, b.status || 'ACTIVE']);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'SEMESTER_CREATED','semester',$2,$3)`, [request.authUser?.id, r.rows[0].id, { status: b.status || 'ACTIVE' }]);
        return r.rows[0];
    }
    async update(id, request, b) {
        const r = await this.db.query(`UPDATE semesters SET name=COALESCE($1,name), starts_on=COALESCE($2,starts_on),
      ends_on=COALESCE($3,ends_on), academic_year=COALESCE($4,academic_year), semester_number=COALESCE($5,semester_number),
      enrollment_deadline=COALESCE($6,enrollment_deadline), status=COALESCE($7,status), updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *`, [b.name?.trim() || null, b.startsOn || null, b.endsOn || null, b.academicYear?.trim() || null, b.semesterNumber || null, b.enrollmentDeadline || null, b.status || null, id]);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'SEMESTER_UPDATED','semester',$2,$3)`, [request.authUser?.id, id, { status: b.status || null }]);
        return r.rows[0];
    }
    async delete(id, request) {
        const linked = await this.db.query('SELECT 1 FROM courses WHERE semester_id=$1 LIMIT 1', [id]);
        if (linked.rows.length)
            throw new common_1.BadRequestException('Semester cannot be deleted while courses are linked.');
        const r = await this.db.query('DELETE FROM semesters WHERE id=$1 RETURNING id', [id]);
        if (!r.rows[0])
            throw new common_1.BadRequestException('Semester not found.');
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'SEMESTER_DELETED','semester',$2,'{}')`, [request.authUser?.id, id]);
        return { deleted: true, id: r.rows[0].id };
    }
};
exports.SemestersController = SemestersController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SemestersController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SemestersController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], SemestersController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SemestersController.prototype, "delete", null);
exports.SemestersController = SemestersController = __decorate([
    (0, common_1.Controller)('semesters'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], SemestersController);
let CoursesController = class CoursesController {
    db;
    constructor(db) {
        this.db = db;
    }
    async listOfferings(request) {
        const roles = request.authUser?.roles || [];
        const isAdmin = roles.some(role => /^(Admin|Administrator)$/i.test(role));
        const isTeacher = roles.some(role => /^Teacher$/i.test(role));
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
        ORDER BY s.starts_on DESC,c.code`, [request.authUser?.id]).then(r => r.rows);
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
        ORDER BY s.starts_on DESC,c.code`, [request.authUser?.id]).then(r => r.rows);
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
      ORDER BY s.starts_on DESC,c.code`).then(r => r.rows);
    }
    async myEnrollments(request) {
        return this.db.query(`
      SELECT e.id,e.status,e.created_at,e.updated_at,
        c.id AS course_id,c.code,c.title,c.description,c.status AS course_status,
        d.name AS department_name,s.name AS semester_name,s.starts_on,s.ends_on
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      WHERE e.student_id=$1
      ORDER BY e.created_at DESC`, [request.authUser?.id]).then(r => r.rows);
    }
    async requireAdministrator(userId) {
        if (!userId)
            throw new common_1.ForbiddenException('Administrator access is required.');
        const result = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator')`, [userId]);
        if (!result.rows.length)
            throw new common_1.ForbiddenException('Administrator access is required.');
    }
    list() {
        return this.db.query(`SELECT c.*, d.name AS department_name, s.name AS semester_name,
    s.enrollment_deadline,
    (SELECT count(*)::int FROM enrollments e WHERE e.course_id=c.id AND e.status='ACTIVE') AS enrolled_student_count
    FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
    WHERE c.status='ACTIVE' AND d.status='ACTIVE' AND s.status='ACTIVE'
    ORDER BY c.title`).then(r => r.rows);
    }
    find(id) {
        return this.db.query('SELECT c.*, d.name AS department_name, s.name AS semester_name FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id WHERE c.id=$1', [id]).then(r => r.rows[0]);
    }
    async create(request, b) {
        if (!b.departmentId || !b.semesterId || !b.code?.trim() || !b.title?.trim())
            throw new common_1.BadRequestException('Department, semester, code, and title are required.');
        const capacity = b.capacity === undefined ? 60 : Number(b.capacity);
        if (!Number.isInteger(capacity) || capacity <= 0)
            throw new common_1.BadRequestException('Course capacity must be a positive whole number.');
        const r = await this.db.query(`INSERT INTO courses(department_id, semester_id, code, title, description, capacity)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [b.departmentId, b.semesterId, b.code.trim().toUpperCase(), b.title.trim(), b.description || '', capacity]);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'COURSE_CREATED','course',$2,$3)`, [request.authUser?.id, r.rows[0].id, { code: b.code }]);
        return r.rows[0];
    }
    async update(id, request, b) {
        if (b.capacity !== undefined) {
            const capacity = Number(b.capacity);
            if (!Number.isInteger(capacity) || capacity <= 0)
                throw new common_1.BadRequestException('Course capacity must be a positive whole number.');
        }
        const r = await this.db.query(`UPDATE courses SET code=COALESCE($1,code), title=COALESCE($2,title),
      description=COALESCE($3,description), status=COALESCE($4,status),
      department_id=COALESCE($5,department_id), semester_id=COALESCE($6,semester_id),
      capacity=COALESCE($7,capacity),
      updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *`, [b.code?.trim().toUpperCase(), b.title, b.description, b.status, b.departmentId, b.semesterId, b.capacity === undefined ? null : Number(b.capacity), id]);
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'COURSE_UPDATED','course',$2,$3)`, [request.authUser?.id, id, { status: b.status || null }]);
        return r.rows[0];
    }
    async delete(id, request) {
        const linked = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 LIMIT 1`, [id]);
        if (linked.rows.length)
            throw new common_1.BadRequestException('Course cannot be deleted while student enrollments exist.');
        const r = await this.db.query('DELETE FROM courses WHERE id=$1 RETURNING id', [id]);
        if (!r.rows[0])
            throw new common_1.BadRequestException('Course not found.');
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'COURSE_DELETED','course',$2,'{}')`, [request.authUser?.id, id]);
        return { deleted: true, id: r.rows[0].id };
    }
    async assignTeacher(courseId, userId, b) {
        if (!b.userId)
            throw new common_1.BadRequestException('Select an account to assign.');
        const course = await this.db.query(`
      SELECT c.id,c.department_id,c.status,d.status AS department_status,s.status AS semester_status
      FROM courses c
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      WHERE c.id=$1`, [courseId]);
        if (!course.rows.length)
            throw new common_1.BadRequestException('Course not found.');
        if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
            throw new common_1.BadRequestException('The course, department, or semester is not active.');
        }
        const account = await this.db.query(`
      SELECT u.status FROM users u
      JOIN user_roles ur ON ur.user_id=u.id
      JOIN roles r ON r.id=ur.role_id
      WHERE u.id=$1 AND r.name='Teacher'`, [b.userId]);
        if (!account.rows.length)
            throw new common_1.BadRequestException('The selected account is not a Teacher.');
        if (account.rows[0].status !== 'ACTIVE')
            throw new common_1.BadRequestException('The selected Teacher account is inactive.');
        const eligible = await this.db.query(`
      SELECT 1 FROM courses c
      JOIN teacher_department_requests tdr ON tdr.department_id=c.department_id AND tdr.status='APPROVED'
      JOIN user_roles ur ON ur.user_id=tdr.teacher_id
      JOIN roles r ON r.id=ur.role_id AND r.name='Teacher'
      WHERE c.id=$1 AND tdr.teacher_id=$2`, [courseId, b.userId]);
        const legacyTeacher = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name='Teacher'
        AND NOT EXISTS (SELECT 1 FROM teacher_department_requests tdr WHERE tdr.teacher_id=$1)`, [b.userId]);
        const administrator = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator')`, [b.userId]);
        if (!eligible.rows.length && !legacyTeacher.rows.length && !administrator.rows.length)
            throw new common_1.BadRequestException('Teacher must be approved for this course department.');
        await this.db.query('INSERT INTO course_teachers(course_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [courseId, b.userId]);
        return { courseId, userId: b.userId };
    }
    async unassignTeacher(courseId, teacherId, userId) {
        await this.requireAdministrator(userId);
        await this.db.query('DELETE FROM course_teachers WHERE course_id=$1 AND user_id=$2', [courseId, teacherId]);
        return { courseId, teacherId };
    }
    listTeachers(courseId) {
        return this.db.query(`SELECT u.* FROM course_teachers ct JOIN users u ON u.id=ct.user_id WHERE ct.course_id=$1`, [courseId]).then(r => r.rows);
    }
    async enroll(courseId, request, b) {
        const studentId = request.authUser?.roles?.some(role => /^Student$/i.test(role))
            ? request.authUser.id
            : b.studentId;
        if (!studentId)
            throw new common_1.BadRequestException('Select a student.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const student = await client.query(`
        SELECT u.id,u.status FROM users u
        JOIN user_roles ur ON ur.user_id=u.id
        JOIN roles r ON r.id=ur.role_id
        WHERE u.id=$1 AND r.name='Student'`, [studentId]);
            if (!student.rows.length)
                throw new common_1.BadRequestException('The selected account is not a Student.');
            if (student.rows[0].status !== 'ACTIVE')
                throw new common_1.BadRequestException('The selected Student account is inactive.');
            const course = await client.query(`
        SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline
        FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
        WHERE c.id=$1 FOR UPDATE OF c`, [courseId]);
            if (!course.rows.length)
                throw new common_1.BadRequestException('Course not found.');
            if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
                throw new common_1.BadRequestException('The course, department, or semester is not active.');
            }
            if (course.rows[0].enrollment_deadline) {
                const deadlineEnd = new Date(`${String(course.rows[0].enrollment_deadline).slice(0, 10)}T23:59:59.999Z`);
                if (new Date() > deadlineEnd)
                    throw new common_2.ConflictException('The enrollment deadline has passed.');
            }
            const existing = await client.query(`SELECT status FROM enrollments WHERE course_id=$1 AND student_id=$2`, [courseId, studentId]);
            if (!existing.rows.length || existing.rows[0].status !== 'ACTIVE') {
                const enrolled = await client.query(`SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`, [courseId]);
                if (Number(enrolled.rows[0].count) >= Number(course.rows[0].capacity)) {
                    throw new common_2.ConflictException('This course has reached its enrollment capacity.');
                }
            }
            const r = await client.query(`
        INSERT INTO enrollments(course_id,student_id,status)
        VALUES ($1,$2,'ACTIVE')
        ON CONFLICT (course_id,student_id) DO UPDATE
        SET status='ACTIVE',updated_at=CURRENT_TIMESTAMP
        RETURNING *`, [courseId, studentId]);
            await client.query('COMMIT');
            return r.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    listEnrollments(courseId) {
        return this.db.query(`SELECT e.*, u.email,u.display_name FROM enrollments e JOIN users u ON u.id=e.student_id WHERE e.course_id=$1`, [courseId]).then(r => r.rows);
    }
    async withdraw(courseId, request) {
        const r = await this.db.query(`
      UPDATE enrollments SET status='WITHDRAWN',updated_at=CURRENT_TIMESTAMP
      WHERE course_id=$1 AND student_id=$2
      RETURNING *`, [courseId, request.authUser?.id]);
        if (!r.rows[0])
            throw new common_1.BadRequestException('Enrollment not found.');
        return r.rows[0];
    }
    async joinWaitlist(courseId, request) {
        const course = await this.db.query(`
      SELECT c.id,c.capacity,c.status,d.status AS department_status,s.status AS semester_status
      FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
      WHERE c.id=$1`, [courseId]);
        if (!course.rows[0])
            throw new common_1.BadRequestException('Course not found.');
        if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
            throw new common_1.BadRequestException('The course, department, or semester is not active.');
        }
        const count = await this.db.query(`SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`, [courseId]);
        if (Number(count.rows[0].count) < Number(course.rows[0].capacity)) {
            throw new common_1.BadRequestException('This course is not full.');
        }
        const r = await this.db.query(`
      INSERT INTO course_waitlist(course_id,student_id,status)
      VALUES ($1,$2,'PENDING')
      ON CONFLICT(course_id,student_id) DO UPDATE SET status='PENDING',updated_at=CURRENT_TIMESTAMP
      RETURNING *`, [courseId, request.authUser?.id]);
        return r.rows[0];
    }
    async leaveWaitlist(courseId, request) {
        const r = await this.db.query(`
      UPDATE course_waitlist SET status='CANCELLED',updated_at=CURRENT_TIMESTAMP
      WHERE course_id=$1 AND student_id=$2 AND status='PENDING'
      RETURNING *`, [courseId, request.authUser?.id]);
        if (!r.rows[0])
            throw new common_1.BadRequestException('Waitlist entry not found.');
        return r.rows[0];
    }
    async myWaitlist(request) {
        return this.db.query(`
      SELECT w.*,c.code,c.title,d.name AS department_name,s.name AS semester_name
      FROM course_waitlist w
      JOIN courses c ON c.id=w.course_id
      JOIN departments d ON d.id=c.department_id
      JOIN semesters s ON s.id=c.semester_id
      WHERE w.student_id=$1 AND w.status='PENDING'
      ORDER BY w.created_at`, [request.authUser?.id]).then(r => r.rows);
    }
};
exports.CoursesController = CoursesController;
__decorate([
    (0, common_1.Get)('offerings'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher', 'Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "listOfferings", null);
__decorate([
    (0, common_1.Get)('my-enrollments'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "myEnrollments", null);
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.Public)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CoursesController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':courseId'),
    (0, auth_decorators_1.Public)(),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CoursesController.prototype, "find", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':courseId'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':courseId'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':courseId/teachers'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Headers)('x-user-id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "assignTeacher", null);
__decorate([
    (0, common_1.Delete)(':courseId/teachers/:teacherId'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Param)('teacherId')),
    __param(2, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "unassignTeacher", null);
__decorate([
    (0, common_1.Get)(':courseId/teachers'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CoursesController.prototype, "listTeachers", null);
__decorate([
    (0, common_1.Post)(':courseId/enrollments'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Student'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "enroll", null);
__decorate([
    (0, common_1.Get)(':courseId/enrollments'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CoursesController.prototype, "listEnrollments", null);
__decorate([
    (0, common_1.Patch)(':courseId/enrollments/me'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "withdraw", null);
__decorate([
    (0, common_1.Post)(':courseId/waitlist'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "joinWaitlist", null);
__decorate([
    (0, common_1.Delete)(':courseId/waitlist/me'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "leaveWaitlist", null);
__decorate([
    (0, common_1.Get)('waitlist/me'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "myWaitlist", null);
exports.CoursesController = CoursesController = __decorate([
    (0, common_1.Controller)('courses'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], CoursesController);
//# sourceMappingURL=academics.controller.js.map