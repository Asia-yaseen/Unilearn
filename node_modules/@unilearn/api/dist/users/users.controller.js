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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const common_2 = require("@nestjs/common");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_constants_1 = require("../database/database.constants");
const auth_decorators_1 = require("../auth/auth.decorators");
let UsersController = class UsersController {
    pool;
    constructor(pool) {
        this.pool = pool;
    }
    async myProfile(request) {
        const [profile, enrollment] = await Promise.all([
            this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,u.registration_number,u.created_at,u.updated_at,
        se.student_id,se.first_name,se.last_name,se.department,se.program,se.enrollment_year,se.selected_course
        FROM users u LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email
        WHERE u.id=$1 LIMIT 1`, [request.authUser?.id]),
            this.pool.query(`SELECT c.id,c.code,c.title,c.status,d.name AS department_name,s.name AS semester_name,e.status AS enrollment_status
        FROM enrollments e JOIN courses c ON c.id=e.course_id
        LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id
        WHERE e.student_id=$1 ORDER BY e.created_at DESC`, [request.authUser?.id]),
        ]);
        if (!profile.rows[0])
            throw new common_1.BadRequestException('Student profile not found.');
        return { profile: profile.rows[0], enrollments: enrollment.rows };
    }
    async requireAdministrator(userId) {
        if (!userId)
            throw new common_1.ForbiddenException('Administrator access is required.');
        const result = await this.pool.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name='Admin'`, [userId]);
        if (!result.rows.length)
            throw new common_1.ForbiddenException('Administrator access is required.');
    }
    async requireStaff(userId) {
        if (!userId)
            throw new common_1.ForbiddenException('Administrator or Teacher access is required.');
        const result = await this.pool.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id=ur.role_id
      WHERE ur.user_id=$1 AND r.name IN ('Admin', 'Administrator', 'Teacher')`, [userId]);
        if (!result.rows.length)
            throw new common_1.ForbiddenException('Administrator or Teacher access is required.');
    }
    async getStudents() {
        const result = await this.pool.query(`SELECT u.id, u.email, u.display_name AS "displayName", u.status,
              u.created_at AS "createdAt", COALESCE(u.registration_number,se.student_id) AS "registrationNumber",
              se.department, se.program
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id
       LEFT JOIN student_enrollments se ON se.user_id=u.id OR se.email=u.email
       WHERE r.name = 'Student'
       ORDER BY u.created_at DESC`);
        return result.rows;
    }
    async getStudentProfile(id) {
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
        ]);
        if (!profile.rows[0])
            throw new common_1.BadRequestException('Student not found.');
        return { profile: profile.rows[0], enrollments: enrollments.rows, results: results.rows, attendance: attendance.rows };
    }
    async getTeacherProfile(id) {
        const [profile, courses] = await Promise.all([
            this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,u.registration_number,u.created_at,u.updated_at
        FROM users u WHERE u.id=$1 LIMIT 1`, [id]),
            this.pool.query(`SELECT c.id,c.code,c.title,d.name AS department_name,s.name AS semester_name
        FROM course_teachers ct JOIN courses c ON c.id=ct.course_id
        LEFT JOIN departments d ON d.id=c.department_id LEFT JOIN semesters s ON s.id=c.semester_id
        WHERE ct.user_id=$1 ORDER BY c.title`, [id]),
        ]);
        if (!profile.rows[0])
            throw new common_1.BadRequestException('User not found.');
        return { ...profile.rows[0], courses: courses.rows };
    }
    async getEnrollments(userId) {
        await this.requireStaff(userId);
        const result = await this.pool.query(`
      SELECT * FROM student_enrollments ORDER BY created_at DESC`);
        return result.rows;
    }
    async getTeacherDepartmentRequests(userId) {
        await this.requireAdministrator(userId);
        const result = await this.pool.query(`
      SELECT tdr.id, tdr.status, tdr.created_at AS "createdAt",
             u.id AS "teacherId", u.display_name AS "teacherName", u.email AS "teacherEmail",
             d.id AS "departmentId", d.name AS "departmentName"
      FROM teacher_department_requests tdr
      JOIN users u ON u.id=tdr.teacher_id
      JOIN departments d ON d.id=tdr.department_id
      ORDER BY tdr.created_at DESC`);
        return result.rows;
    }
    async reviewTeacherDepartmentRequest(id, userId, body) {
        await this.requireAdministrator(userId);
        if (!['APPROVED', 'REJECTED'].includes(body.status || ''))
            throw new common_1.BadRequestException('Status must be APPROVED or REJECTED.');
        const result = await this.pool.query(`
      UPDATE teacher_department_requests SET status=$1, reviewed_by=$2, reviewed_at=CURRENT_TIMESTAMP, updated_at=CURRENT_TIMESTAMP
      WHERE id=$3 RETURNING *`, [body.status, userId, id]);
        if (!result.rows[0])
            throw new common_1.BadRequestException('Department request not found.');
        return result.rows[0];
    }
    async createEnrollment(request, body) {
        const required = ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender',
            'nationality', 'address', 'city', 'state', 'postalCode', 'country', 'department', 'program', 'selectedCourse',
            'enrollmentYear', 'guardianName', 'guardianPhone', 'guardianRelation', 'previousSchool',
            'previousQualification', 'emergencyContact', 'emergencyPhone'];
        const missing = required.filter(field => body[field] === undefined || String(body[field]).trim() === '');
        if (missing.length)
            throw new common_1.BadRequestException(`Missing required fields: ${missing.join(', ')}`);
        const roles = request.authUser?.roles || [];
        const isStudent = roles.some(role => /^Student$/i.test(role));
        const userId = isStudent ? request.authUser?.id : body.userId;
        if (isStudent && !userId)
            throw new common_1.ForbiddenException('Student account could not be verified.');
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const account = await client.query(`
        SELECT u.id,u.status,u.registration_number FROM users u
        JOIN user_roles ur ON ur.user_id=u.id
        JOIN roles r ON r.id=ur.role_id
        WHERE u.id=$1 AND r.name='Student'`, [userId]);
            if (!account.rows[0])
                throw new common_1.ForbiddenException('Verified Student account is required.');
            if (account.rows[0].status !== 'ACTIVE')
                throw new common_1.ForbiddenException('The Student account is inactive.');
            const registrationNumber = String(body.studentId || '').trim() || account.rows[0].registration_number ||
                `UL-${new Date().getFullYear()}-${String(account.rows[0].id).slice(0, 8).toUpperCase()}`;
            const course = body.courseId
                ? await client.query(`SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline
          FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
          WHERE c.id=$1 FOR UPDATE OF c`, [body.courseId])
                : await client.query(`SELECT c.id,c.status,c.capacity,d.status AS department_status,s.status AS semester_status,s.enrollment_deadline
          FROM courses c JOIN departments d ON d.id=c.department_id JOIN semesters s ON s.id=c.semester_id
          WHERE c.title=$1 OR c.code=$1 LIMIT 1`, [body.selectedCourse]);
            if (!course.rows[0])
                throw new common_1.BadRequestException('Selected course not found.');
            if (course.rows[0].status !== 'ACTIVE' || course.rows[0].department_status !== 'ACTIVE' || course.rows[0].semester_status !== 'ACTIVE') {
                throw new common_1.BadRequestException('The course, department, or semester is not active.');
            }
            if (course.rows[0].enrollment_deadline) {
                const deadlineEnd = new Date(`${String(course.rows[0].enrollment_deadline).slice(0, 10)}T23:59:59.999Z`);
                if (new Date() > deadlineEnd)
                    throw new common_2.ConflictException('The enrollment deadline has passed.');
            }
            const existing = await client.query(`SELECT status FROM enrollments WHERE course_id=$1 AND student_id=$2`, [course.rows[0].id, userId]);
            if (!existing.rows.length || existing.rows[0].status !== 'ACTIVE') {
                const activeCount = await client.query(`SELECT count(*)::int AS count FROM enrollments WHERE course_id=$1 AND status='ACTIVE'`, [course.rows[0].id]);
                if (Number(activeCount.rows[0].count) >= Number(course.rows[0].capacity)) {
                    throw new common_2.ConflictException('This course has reached its enrollment capacity.');
                }
            }
            const result = await client.query(`
        INSERT INTO student_enrollments (
          user_id, student_id, first_name, last_name, email, phone, date_of_birth, gender, nationality,
          address, city, state, postal_code, country, department, program, selected_course, enrollment_year, enrollment_type,
          guardian_name, guardian_phone, guardian_relation, previous_school, previous_qualification,
          emergency_contact, emergency_phone, medical_information
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
        RETURNING *`, [userId, registrationNumber, body.firstName, body.lastName, body.email, body.phone,
                body.dateOfBirth, body.gender, body.nationality, body.address, body.city, body.state, body.postalCode,
                body.country, body.department, body.program, body.selectedCourse, body.enrollmentYear, body.enrollmentType || 'Undergraduate',
                body.guardianName, body.guardianPhone, body.guardianRelation, body.previousSchool,
                body.previousQualification, body.emergencyContact, body.emergencyPhone, body.medicalInformation || '']);
            await client.query(`
        INSERT INTO enrollments(course_id,student_id,status)
        VALUES ($1,$2,'ACTIVE')
        ON CONFLICT (course_id,student_id) DO UPDATE SET status='ACTIVE',updated_at=CURRENT_TIMESTAMP`, [course.rows[0].id, userId]);
            await client.query('UPDATE users SET registration_number=COALESCE(registration_number,$1),updated_at=CURRENT_TIMESTAMP WHERE id=$2', [registrationNumber, userId]);
            await client.query('COMMIT');
            return result.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async updateEnrollment(id, request, body) {
        const roles = request.authUser?.roles || [];
        const isStudent = roles.some(role => /^Student$/i.test(role));
        if (isStudent) {
            const owned = await this.pool.query('SELECT id FROM student_enrollments WHERE id=$1 AND user_id=$2', [id, request.authUser?.id]);
            if (!owned.rows[0])
                throw new common_1.ForbiddenException('You can only update your own enrollment.');
        }
        const fields = {
            studentId: 'student_id', firstName: 'first_name', lastName: 'last_name', email: 'email',
            phone: 'phone', dateOfBirth: 'date_of_birth', gender: 'gender', nationality: 'nationality',
            address: 'address', city: 'city', state: 'state', postalCode: 'postal_code', country: 'country',
            department: 'department', program: 'program', selectedCourse: 'selected_course', enrollmentYear: 'enrollment_year',
            enrollmentType: 'enrollment_type', guardianName: 'guardian_name', guardianPhone: 'guardian_phone',
            guardianRelation: 'guardian_relation', previousSchool: 'previous_school',
            previousQualification: 'previous_qualification', emergencyContact: 'emergency_contact',
            emergencyPhone: 'emergency_phone', medicalInformation: 'medical_information', status: 'status',
        };
        const entries = Object.entries(fields).filter(([key]) => key in body);
        if (!entries.length)
            throw new common_1.BadRequestException('No enrollment fields supplied.');
        const assignments = entries.map(([, column], index) => `${column}=$${index + 1}`);
        const values = entries.map(([key]) => body[key]);
        const result = await this.pool.query(`UPDATE student_enrollments SET ${assignments.join(', ')}, updated_at=CURRENT_TIMESTAMP
       WHERE id=$${values.length + 1} RETURNING *`, [...values, id]);
        if (body.studentId && result.rows[0]?.user_id) {
            await this.pool.query(`UPDATE users SET registration_number=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2`, [body.studentId, result.rows[0].user_id]);
        }
        return result.rows[0];
    }
    async deleteEnrollment(id, userId) {
        await this.requireAdministrator(userId);
        const result = await this.pool.query('DELETE FROM student_enrollments WHERE id=$1 RETURNING id', [id]);
        if (!result.rows[0])
            throw new common_1.BadRequestException('Enrollment not found.');
        return { deleted: true, id: result.rows[0].id };
    }
    async getDatabaseModels() {
        const tables = await this.pool.query(`
      SELECT tablename AS name
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename`);
        const models = [];
        for (const { name } of tables.rows) {
            if (!/^[a-z_][a-z0-9_]*$/i.test(name))
                continue;
            const count = await this.pool.query(`SELECT count(*)::int AS count FROM "${name}"`);
            models.push({ name, count: count.rows[0].count });
        }
        return { database: 'unilearn', models };
    }
    getUsers() {
        return this.pool.query(`SELECT u.id,u.email,u.display_name,u.status,u.created_at,
      COALESCE(array_agg(r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::text[]) AS roles
      FROM users u LEFT JOIN user_roles ur ON ur.user_id=u.id LEFT JOIN roles r ON r.id=ur.role_id
      GROUP BY u.id ORDER BY u.created_at DESC`).then(r => r.rows);
    }
    async createUser(request, body) {
        if (!body.email?.trim() || !body.displayName?.trim() || !body.password || !body.role?.trim())
            throw new common_1.BadRequestException('Email, display name, password, and role are required.');
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const passwordHash = await bcryptjs_1.default.hash(body.password, 12);
            let registrationNumber = null;
            if (body.role === 'Student') {
                const sequence = await client.query(`SELECT nextval('student_registration_seq')::bigint AS number`);
                registrationNumber = `UL-${new Date().getFullYear()}-${String(Number(sequence.rows[0].number)).padStart(5, '0')}`;
            }
            const user = await client.query(`INSERT INTO users(email,password_hash,display_name,status,registration_number) VALUES ($1,$2,$3,'ACTIVE',$4) RETURNING id,email,display_name,status,registration_number,created_at`, [body.email.trim().toLowerCase(), passwordHash, body.displayName.trim(), registrationNumber]);
            const role = await client.query('SELECT id FROM roles WHERE name=$1', [body.role]);
            if (!role.rows[0])
                throw new common_1.BadRequestException('Role does not exist.');
            await client.query('INSERT INTO user_roles(user_id,role_id) VALUES ($1,$2)', [user.rows[0].id, role.rows[0].id]);
            await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'USER_CREATED','user',$2,$3)`, [request.authUser?.id, user.rows[0].id, { role: body.role }]);
            await client.query('COMMIT');
            return user.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async updateUser(id, request, body) {
        await this.requireAdministrator(request.authUser?.id);
        let passwordHash = null;
        if (body.password)
            passwordHash = await bcryptjs_1.default.hash(body.password, 12);
        const result = await this.pool.query(`UPDATE users SET display_name=COALESCE($1,display_name),
      email=COALESCE($2,email), status=COALESCE($3,status),
      password_hash=COALESCE($4,password_hash), updated_at=CURRENT_TIMESTAMP WHERE id=$5
      RETURNING id,email,display_name,status,created_at,updated_at`, [body.displayName || null, body.email?.trim().toLowerCase() || null, body.status || null, passwordHash, id]);
        await this.pool.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'USER_UPDATED','user',$2,$3)`, [request.authUser?.id, id, { status: body.status || null }]);
        return result.rows[0];
    }
};
exports.UsersController = UsersController;
__decorate([
    (0, common_1.Get)('profile/me'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "myProfile", null);
__decorate([
    (0, common_1.Get)('students'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getStudents", null);
__decorate([
    (0, common_1.Get)('students/:id/profile'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getStudentProfile", null);
__decorate([
    (0, common_1.Get)(':id/profile'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getTeacherProfile", null);
__decorate([
    (0, common_1.Get)('enrollments'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getEnrollments", null);
__decorate([
    (0, common_1.Get)('teacher-department-requests'),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getTeacherDepartmentRequests", null);
__decorate([
    (0, common_1.Patch)('teacher-department-requests/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-user-id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "reviewTeacherDepartmentRequest", null);
__decorate([
    (0, common_1.Post)('enrollments'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Student'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createEnrollment", null);
__decorate([
    (0, common_1.Patch)('enrollments/:id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Student'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateEnrollment", null);
__decorate([
    (0, common_1.Delete)('enrollments/:id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deleteEnrollment", null);
__decorate([
    (0, common_1.Get)('database/models'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getDatabaseModels", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsersController.prototype, "getUsers", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createUser", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateUser", null);
exports.UsersController = UsersController = __decorate([
    (0, common_1.Controller)('users'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], UsersController);
//# sourceMappingURL=users.controller.js.map