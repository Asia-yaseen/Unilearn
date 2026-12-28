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
exports.RecordsController = void 0;
const common_1 = require("@nestjs/common");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let RecordsController = class RecordsController {
    db;
    constructor(db) {
        this.db = db;
    }
    async studentAttendance(request) {
        return (await this.db.query(`
      SELECT c.id AS course_id,c.code,c.title,
        s.id AS session_id,s.session_at,s.topic,ar.status
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN attendance_sessions s ON s.course_id=c.id
      JOIN attendance_records ar ON ar.session_id=s.id AND ar.student_id=$1
      WHERE e.student_id=$1 AND e.status='ACTIVE'
      ORDER BY s.session_at DESC`, [request.authUser?.id])).rows;
    }
    async studentResults(request) {
        return (await this.db.query(`
      SELECT r.*,c.code,c.title FROM results r
      JOIN enrollments e ON e.course_id=r.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      JOIN courses c ON c.id=r.course_id
      WHERE r.student_id=$1 AND r.published_at IS NOT NULL
      ORDER BY r.published_at DESC`, [request.authUser?.id])).rows;
    }
    async attendanceReports() {
        const result = await this.db.query(`
      SELECT c.id,c.code,c.title,d.name AS department_name,
        count(DISTINCT s.id)::int AS session_count,
        count(ar.id)::int AS record_count,
        round(100.0 * count(ar.id) FILTER (WHERE ar.status IN ('PRESENT','LATE')) / NULLIF(count(ar.id),0),1)::float AS attendance_rate
      FROM courses c
      LEFT JOIN departments d ON d.id=c.department_id
      LEFT JOIN attendance_sessions s ON s.course_id=c.id
      LEFT JOIN attendance_records ar ON ar.session_id=s.id
      GROUP BY c.id,c.code,c.title,d.name
      ORDER BY c.title`);
        return result.rows;
    }
    async resultsReports() {
        const result = await this.db.query(`
      SELECT c.id,c.code,c.title,d.name AS department_name,
        count(r.id)::int AS published_results,
        coalesce(round(avg(r.score / NULLIF(r.maximum_score,0) * 100),1),0)::float AS average_percentage,
        coalesce(round(max(r.score / NULLIF(r.maximum_score,0) * 100),1),0)::float AS highest_percentage
      FROM courses c
      LEFT JOIN departments d ON d.id=c.department_id
      LEFT JOIN results r ON r.course_id=c.id AND r.published_at IS NOT NULL
      GROUP BY c.id,c.code,c.title,d.name
      ORDER BY c.title`);
        return result.rows;
    }
    sessions(courseId) {
        return this.db.query('SELECT * FROM attendance_sessions WHERE course_id=$1 ORDER BY session_at DESC', [courseId]).then(r => r.rows);
    }
    async createSession(courseId, b) {
        if (!b.teacherId || !b.sessionAt)
            throw new common_1.BadRequestException('Teacher and session time are required.');
        const r = await this.db.query(`INSERT INTO attendance_sessions(course_id,teacher_id,session_at,topic) VALUES ($1,$2,$3,$4) RETURNING *`, [courseId, b.teacherId, b.sessionAt, b.topic || '']);
        return r.rows[0];
    }
    async saveAttendance(sessionId, b) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            for (const record of b.records || []) {
                await client.query(`INSERT INTO attendance_records(session_id,student_id,status,recorded_by)
          VALUES ($1,$2,$3,$4)
          ON CONFLICT (session_id,student_id) DO UPDATE SET status=EXCLUDED.status,recorded_by=EXCLUDED.recorded_by,updated_at=CURRENT_TIMESTAMP`, [sessionId, record.studentId, record.status, b.recordedBy]);
            }
            await client.query('COMMIT');
            return this.db.query('SELECT * FROM attendance_records WHERE session_id=$1', [sessionId]).then(r => r.rows);
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    attendance(courseId) {
        return this.db.query(`SELECT ar.*, a.session_at,a.topic FROM attendance_records ar JOIN attendance_sessions a ON a.id=ar.session_id WHERE a.course_id=$1 ORDER BY a.session_at DESC`, [courseId]).then(r => r.rows);
    }
    results(courseId) {
        return this.db.query(`SELECT r.*,u.email,u.display_name FROM results r JOIN users u ON u.id=r.student_id WHERE r.course_id=$1 ORDER BY r.created_at DESC`, [courseId]).then(r => r.rows);
    }
    async createResult(courseId, b) {
        if (!b.studentId || !b.activityType)
            throw new common_1.BadRequestException('Student and assessment type are required.');
        if (!Number.isFinite(Number(b.score)) || !Number.isFinite(Number(b.maximumScore)) || Number(b.maximumScore) <= 0 || Number(b.score) < 0 || Number(b.score) > Number(b.maximumScore)) {
            throw new common_1.BadRequestException('Score must be between zero and maximum marks.');
        }
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const r = await client.query(`INSERT INTO results(course_id,student_id,activity_type,activity_id,score,maximum_score,published_at)
        VALUES ($1,$2,$3,COALESCE($4, gen_random_uuid()),$5,$6,CURRENT_TIMESTAMP) RETURNING *`, [courseId, b.studentId, b.activityType, b.activityId || null, b.score, b.maximumScore]);
            await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES ($1,'RESULT_PUBLISHED','result',$2,$3)`, [b.actorId || null, r.rows[0].id, { score: b.score }]);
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
    async correctResult(id, b) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const r = await client.query('UPDATE results SET score=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *', [b.score, id]);
            await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES ($1,'RESULT_CORRECTED','result',$2,$3)`, [b.actorId || null, id, { score: b.score }]);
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
    async progress(studentId, request) {
        const user = request.authUser;
        const isStaff = user?.roles?.some(role => /^(Admin|Administrator|Teacher)$/i.test(role));
        if (!isStaff && user?.id !== studentId) {
            throw new common_1.ForbiddenException('You cannot access another student progress report.');
        }
        const [results, attendance] = await Promise.all([
            this.db.query(`SELECT r.*, c.code,c.title FROM results r JOIN courses c ON c.id=r.course_id WHERE r.student_id=$1 AND r.published_at IS NOT NULL`, [studentId]),
            this.db.query(`SELECT ar.status,count(*)::int AS count FROM attendance_records ar WHERE ar.student_id=$1 GROUP BY ar.status`, [studentId]),
        ]);
        return { studentId, results: results.rows, attendance: attendance.rows };
    }
};
exports.RecordsController = RecordsController;
__decorate([
    (0, common_1.Get)('student/attendance'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "studentAttendance", null);
__decorate([
    (0, common_1.Get)('student/results'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "studentResults", null);
__decorate([
    (0, common_1.Get)('admin/attendance-reports'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "attendanceReports", null);
__decorate([
    (0, common_1.Get)('admin/results-reports'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "resultsReports", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/attendance-sessions'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RecordsController.prototype, "sessions", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/attendance-sessions'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "createSession", null);
__decorate([
    (0, common_1.Put)('attendance-sessions/:sessionId/records'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('sessionId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "saveAttendance", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/attendance'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RecordsController.prototype, "attendance", null);
__decorate([
    (0, common_1.Get)('courses/:courseId/results'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], RecordsController.prototype, "results", null);
__decorate([
    (0, common_1.Post)('courses/:courseId/results'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "createResult", null);
__decorate([
    (0, common_1.Patch)('results/:resultId'),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('resultId')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "correctResult", null);
__decorate([
    (0, common_1.Get)('students/:studentId/progress-report'),
    __param(0, (0, common_1.Param)('studentId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], RecordsController.prototype, "progress", null);
exports.RecordsController = RecordsController = __decorate([
    (0, common_1.Controller)(),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], RecordsController);
//# sourceMappingURL=records.controller.js.map