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
exports.ResourcesController = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let ResourcesController = class ResourcesController {
    db;
    constructor(db) {
        this.db = db;
    }
    async requireResourceAccess(resource, user) {
        const roles = user?.roles || [];
        if (roles.some(role => /^(Admin|Administrator)$/i.test(role)))
            return;
        if (!resource.course_id) {
            if (roles.some(role => /^Teacher$/i.test(role)) || roles.some(role => /^Student$/i.test(role)))
                return;
            throw new common_1.ForbiddenException('Resource is not available.');
        }
        if (roles.some(role => /^Teacher$/i.test(role))) {
            const assigned = await this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [resource.course_id, user?.id]);
            if (assigned.rows.length)
                return;
        }
        if (roles.some(role => /^Student$/i.test(role))) {
            const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [resource.course_id, user?.id]);
            if (enrolled.rows.length)
                return;
        }
        throw new common_1.ForbiddenException('Resource is not available for your account.');
    }
    search(q, request) {
        const user = request.authUser;
        const roles = user?.roles || [];
        const isAdmin = roles.some(role => /^(Admin|Administrator)$/i.test(role));
        const isTeacher = roles.some(role => /^Teacher$/i.test(role));
        const isStudent = roles.some(role => /^Student$/i.test(role));
        if (isStudent) {
            return this.db.query(`SELECT r.*, d.name AS department_name, c.title AS course_name,
        u.display_name AS uploaded_by
        FROM resources r
        JOIN departments d ON d.id=r.department_id
        LEFT JOIN courses c ON c.id=r.course_id
        LEFT JOIN users u ON u.id=r.owner_id
        JOIN enrollments e ON e.course_id=r.course_id AND e.student_id=$3 AND e.status='ACTIVE'
        WHERE r.published_at IS NOT NULL
          AND ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)
        ORDER BY r.created_at DESC`, [q.search || '', (q.type || '').toUpperCase(), user?.id]).then(r => r.rows);
        }
        if (isTeacher) {
            return this.db.query(`SELECT r.*, d.name AS department_name, c.title AS course_name,
        u.display_name AS uploaded_by
        FROM resources r
        JOIN departments d ON d.id=r.department_id
        LEFT JOIN courses c ON c.id=r.course_id
        LEFT JOIN users u ON u.id=r.owner_id
        JOIN course_teachers ct ON ct.course_id=r.course_id AND ct.user_id=$3
        WHERE r.published_at IS NOT NULL
          AND ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)
        ORDER BY r.created_at DESC`, [q.search || '', (q.type || '').toUpperCase(), user?.id]).then(r => r.rows);
        }
        if (!isAdmin)
            return Promise.resolve([]);
        return this.db.query(`SELECT r.*, d.name AS department_name, c.title AS course_name,
      u.display_name AS uploaded_by
      FROM resources r
      JOIN departments d ON d.id=r.department_id
      LEFT JOIN courses c ON c.id=r.course_id
      LEFT JOIN users u ON u.id=r.owner_id
      WHERE ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)
      ORDER BY r.created_at DESC`, [q.search || '', (q.type || '').toUpperCase()]).then(r => r.rows);
    }
    async create(b) {
        if (!b.ownerId || !b.departmentId || !b.title?.trim() || !b.resourceType?.trim() || !b.storageKey?.trim())
            throw new common_1.BadRequestException('Resource metadata is required.');
        const r = await this.db.query(`INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [b.ownerId, b.departmentId, b.courseId || null, b.title.trim(), b.resourceType.toUpperCase(), b.storageKey, b.classification || 'COURSE']);
        return r.rows[0];
    }
    async find(id, request) {
        const resource = await this.db.query('SELECT * FROM resources WHERE id=$1', [id]);
        if (!resource.rows[0])
            throw new common_1.ForbiddenException('Resource is not available.');
        await this.requireResourceAccess(resource.rows[0], request.authUser);
        return resource.rows[0];
    }
    async update(id, b) {
        const r = await this.db.query('UPDATE resources SET title=COALESCE($1,title), classification=COALESCE($2,classification), updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *', [b.title, b.classification, id]);
        return r.rows[0];
    }
    publish(id) { return this.db.query('UPDATE resources SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0]); }
    revoke(id) { return this.db.query('UPDATE resources SET published_at=NULL WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0]); }
    async download(id, request) {
        const result = await this.db.query(`SELECT id,title,storage_key,resource_type,course_id,mime_type,original_name
      FROM resources WHERE id=$1`, [id]);
        if (!result.rows[0])
            throw new common_1.ForbiddenException('Resource is not available.');
        await this.requireResourceAccess(result.rows[0], request.authUser);
        const storageKey = String(result.rows[0].storage_key || '');
        if (storageKey.startsWith('uploads/')) {
            const filePath = (0, path_1.resolve)(process.cwd(), storageKey);
            if ((0, fs_1.existsSync)(filePath)) {
                return new common_1.StreamableFile((0, fs_1.createReadStream)(filePath), {
                    type: result.rows[0].mime_type || 'application/octet-stream',
                    disposition: `attachment; filename="${(0, path_1.basename)(result.rows[0].original_name || result.rows[0].title)}"`,
                });
            }
        }
        throw new common_1.ForbiddenException('The uploaded file is not available.');
    }
};
exports.ResourcesController = ResourcesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], ResourcesController.prototype, "search", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "find", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ResourcesController.prototype, "publish", null);
__decorate([
    (0, common_1.Post)(':id/revoke'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator', 'Teacher'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ResourcesController.prototype, "revoke", null);
__decorate([
    (0, common_1.Get)(':id/download'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ResourcesController.prototype, "download", null);
exports.ResourcesController = ResourcesController = __decorate([
    (0, common_1.Controller)('resources'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], ResourcesController);
//# sourceMappingURL=resources.controller.js.map