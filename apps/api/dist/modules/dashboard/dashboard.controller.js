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
exports.SettingsController = exports.DashboardController = void 0;
const common_1 = require("@nestjs/common");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let DashboardController = class DashboardController {
    db;
    constructor(db) {
        this.db = db;
    }
    async requireAdministrator(userId) {
        if (!userId)
            throw new common_1.ForbiddenException('Administrator access is required.');
        const result = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1 AND r.name IN ('Admin', 'Administrator')
    `, [userId]);
        if (!result.rows.length)
            throw new common_1.ForbiddenException('Administrator access is required.');
    }
    async summary(userId) {
        await this.requireAdministrator(userId);
        const [totals, enrollmentStats, attendance, performance] = await Promise.all([
            this.db.query(`
        SELECT
          (SELECT count(*) FROM departments) AS departments,
          (SELECT count(*) FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='Student') AS students,
          (SELECT count(*) FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='Teacher' AND u.status='ACTIVE') AS active_teachers,
          (SELECT count(*) FROM courses WHERE status='ACTIVE') AS courses,
          (SELECT count(*) FROM semesters) AS semesters,
          (SELECT count(*) FROM courses WHERE status='ACTIVE') AS active_offerings
      `),
            this.db.query(`
        SELECT status, count(*)::int AS count
        FROM enrollments GROUP BY status ORDER BY status
      `),
            this.db.query(`
        SELECT ar.status, count(*)::int AS count
        FROM attendance_records ar GROUP BY ar.status ORDER BY ar.status
      `),
            this.db.query(`
        SELECT count(*)::int AS published_results,
          COALESCE(round(avg(score / NULLIF(maximum_score, 0) * 100), 1), 0)::float AS average_percentage,
          COALESCE(round(max(score / NULLIF(maximum_score, 0) * 100), 1), 0)::float AS highest_percentage
        FROM results WHERE published_at IS NOT NULL
      `),
        ]);
        return {
            totals: {
                departments: Number(totals.rows[0].departments),
                registeredStudents: Number(totals.rows[0].students),
                activeTeachers: Number(totals.rows[0].active_teachers),
                courses: Number(totals.rows[0].courses),
                semesters: Number(totals.rows[0].semesters),
                activeCourseOfferings: Number(totals.rows[0].active_offerings),
            },
            enrollments: enrollmentStats.rows.map(row => ({ status: row.status, count: Number(row.count) })),
            attendance: attendance.rows.map(row => ({ status: row.status, count: Number(row.count) })),
            academicPerformance: {
                publishedResults: Number(performance.rows[0].published_results),
                averagePercentage: Number(performance.rows[0].average_percentage),
                highestPercentage: Number(performance.rows[0].highest_percentage),
            },
        };
    }
};
exports.DashboardController = DashboardController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Headers)('x-user-id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DashboardController.prototype, "summary", null);
exports.DashboardController = DashboardController = __decorate([
    (0, common_1.Controller)('admin/dashboard'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], DashboardController);
let SettingsController = class SettingsController {
    db;
    constructor(db) {
        this.db = db;
    }
    async get() {
        const result = await this.db.query('SELECT key,value,updated_at FROM system_settings ORDER BY key');
        return result.rows.reduce((settings, row) => {
            settings[row.key] = row.value;
            return settings;
        }, {});
    }
    async update(request, body) {
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            if (body.general) {
                await client.query(`INSERT INTO system_settings(key,value,updated_at)
          VALUES ('general',$1,CURRENT_TIMESTAMP)
          ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=CURRENT_TIMESTAMP`, [JSON.stringify(body.general)]);
            }
            if (body.academic) {
                if (body.academic.passingGrade !== undefined && (body.academic.passingGrade < 0 || body.academic.passingGrade > 100)) {
                    throw new common_1.BadRequestException('Passing grade must be between 0 and 100.');
                }
                if (body.academic.defaultMaxEnrollment !== undefined && (!Number.isInteger(body.academic.defaultMaxEnrollment) || body.academic.defaultMaxEnrollment <= 0)) {
                    throw new common_1.BadRequestException('Maximum enrollment must be a positive whole number.');
                }
                await client.query(`INSERT INTO system_settings(key,value,updated_at)
          VALUES ('academic',$1,CURRENT_TIMESTAMP)
          ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=CURRENT_TIMESTAMP`, [JSON.stringify(body.academic)]);
            }
            await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'SYSTEM_SETTINGS_UPDATED','settings','00000000-0000-0000-0000-000000000000',$2)`, [request.authUser?.id, JSON.stringify({ keys: Object.keys(body) })]);
            await client.query('COMMIT');
            return this.get();
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
};
exports.SettingsController = SettingsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SettingsController.prototype, "get", null);
__decorate([
    (0, common_1.Patch)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], SettingsController.prototype, "update", null);
exports.SettingsController = SettingsController = __decorate([
    (0, common_1.Controller)('settings'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], SettingsController);
//# sourceMappingURL=dashboard.controller.js.map