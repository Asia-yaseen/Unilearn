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
exports.AuditController = exports.AnnouncementsAdminController = exports.AnnouncementsController = exports.MessagingController = void 0;
const common_1 = require("@nestjs/common");
const database_constants_1 = require("../../database/database.constants");
const auth_decorators_1 = require("../../auth/auth.decorators");
let MessagingController = class MessagingController {
    db;
    constructor(db) {
        this.db = db;
    }
    async studentPrivateChat(courseId, request) {
        const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId, request.authUser?.id]);
        if (!enrolled.rows.length)
            throw new common_1.ForbiddenException('You are not enrolled in this course.');
        const teacher = await this.db.query(`SELECT user_id FROM course_teachers WHERE course_id=$1 LIMIT 1`, [courseId]);
        if (!teacher.rows[0])
            throw new common_1.BadRequestException('No teacher is assigned to this course.');
        const teacherId = teacher.rows[0].user_id;
        const existing = await this.db.query(`
      SELECT c.id FROM conversations c
      JOIN conversation_participants p1 ON p1.conversation_id=c.id AND p1.user_id=$2 AND p1.left_at IS NULL
      JOIN conversation_participants p2 ON p2.conversation_id=c.id AND p2.user_id=$3 AND p2.left_at IS NULL
      WHERE c.course_id=$1 AND c.kind='DIRECT' LIMIT 1`, [courseId, request.authUser?.id, teacherId]);
        if (existing.rows[0])
            return existing.rows[0];
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const conversation = await client.query(`INSERT INTO conversations(course_id,kind) VALUES ($1,'DIRECT') RETURNING *`, [courseId]);
            await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2),($1,$3) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, request.authUser?.id, teacherId]);
            await client.query('COMMIT');
            return conversation.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    list(request) {
        return this.db.query(`SELECT c.* FROM conversations c
      JOIN conversation_participants cp ON cp.conversation_id=c.id
      WHERE cp.user_id=$1 AND cp.left_at IS NULL
      ORDER BY c.updated_at DESC`, [request.authUser?.id]).then(r => r.rows);
    }
    async create(request, b) {
        const kind = b.kind || 'COURSE_GROUP';
        if (!['DIRECT', 'COURSE_GROUP', 'ANNOUNCEMENT'].includes(kind))
            throw new common_1.BadRequestException('Invalid conversation type.');
        if (b.courseId) {
            const roles = request.authUser?.roles || [];
            if (roles.some(role => /^Student$/i.test(role))) {
                const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [b.courseId, request.authUser?.id]);
                if (!enrolled.rows.length)
                    throw new common_1.ForbiddenException('You are not enrolled in this course.');
            }
            else if (roles.some(role => /^Teacher$/i.test(role))) {
                const assigned = await this.db.query(`SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2`, [b.courseId, request.authUser?.id]);
                if (!assigned.rows.length)
                    throw new common_1.ForbiddenException('You are not assigned to this course.');
            }
        }
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const conversation = await client.query('INSERT INTO conversations(course_id,kind) VALUES ($1,$2) RETURNING *', [b.courseId || null, kind]);
            await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, request.authUser?.id]);
            for (const userId of b.participantIds || []) {
                if (b.courseId) {
                    const authorized = await client.query(`
            SELECT 1 FROM (
              SELECT student_id AS user_id FROM enrollments WHERE course_id=$1 AND status='ACTIVE'
              UNION
              SELECT user_id FROM course_teachers WHERE course_id=$1
            ) participants WHERE user_id=$2`, [b.courseId, userId]);
                    if (!authorized.rows.length)
                        throw new common_1.ForbiddenException('Participant is not authorized for this course.');
                }
                await client.query('INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [conversation.rows[0].id, userId]);
            }
            await client.query('COMMIT');
            return conversation.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async messages(id, request) {
        const member = await this.db.query(`SELECT 1 FROM conversation_participants
      WHERE conversation_id=$1 AND user_id=$2 AND left_at IS NULL`, [id, request.authUser?.id]);
        if (!member.rows.length)
            throw new common_1.ForbiddenException('You are not a participant in this conversation.');
        return this.db.query(`SELECT m.*,u.display_name AS sender_name FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.conversation_id=$1 ORDER BY m.sent_at`, [id]).then(r => r.rows);
    }
    async send(id, request, b) {
        if (!b.body?.trim())
            throw new common_1.BadRequestException('Message body is required.');
        const member = await this.db.query(`SELECT 1 FROM conversation_participants WHERE conversation_id=$1 AND user_id=$2 AND left_at IS NULL`, [id, request.authUser?.id]);
        if (!member.rows.length)
            throw new common_1.BadRequestException('Sender is not an active conversation participant.');
        const r = await this.db.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3) RETURNING *`, [id, request.authUser?.id, b.body.trim()]);
        await this.db.query('UPDATE conversations SET updated_at=CURRENT_TIMESTAMP WHERE id=$1', [id]);
        return r.rows[0];
    }
};
exports.MessagingController = MessagingController;
__decorate([
    (0, common_1.Post)('student/courses/:courseId/private-chat'),
    (0, auth_decorators_1.Roles)('Student'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MessagingController.prototype, "studentPrivateChat", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MessagingController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], MessagingController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':conversationId/messages'),
    __param(0, (0, common_1.Param)('conversationId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MessagingController.prototype, "messages", null);
__decorate([
    (0, common_1.Post)(':conversationId/messages'),
    __param(0, (0, common_1.Param)('conversationId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], MessagingController.prototype, "send", null);
exports.MessagingController = MessagingController = __decorate([
    (0, common_1.Controller)('conversations'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], MessagingController);
let AnnouncementsController = class AnnouncementsController {
    db;
    constructor(db) {
        this.db = db;
    }
    async announcements(courseId, request) {
        const roles = request.authUser?.roles || [];
        if (roles.some(role => /^Student$/i.test(role))) {
            const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId, request.authUser?.id]);
            if (!enrolled.rows.length)
                throw new common_1.ForbiddenException('You are not enrolled in this course.');
        }
        return this.db.query(`SELECT c.*, m.body AS latest_message FROM conversations c
      LEFT JOIN LATERAL (SELECT body FROM messages WHERE conversation_id=c.id ORDER BY sent_at DESC LIMIT 1) m ON true
      WHERE c.course_id=$1 AND c.kind='ANNOUNCEMENT' ORDER BY c.updated_at DESC`, [courseId]).then(r => r.rows);
    }
    async create(courseId, request, b) {
        if (!b.body?.trim())
            throw new common_1.BadRequestException('Announcement text is required.');
        const roles = request.authUser?.roles || [];
        if (roles.some(role => /^Teacher$/i.test(role))) {
            const assigned = await this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [courseId, request.authUser?.id]);
            if (!assigned.rows.length)
                throw new common_1.ForbiddenException('You are not assigned to this course.');
        }
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const conversation = await client.query(`INSERT INTO conversations(course_id,kind) VALUES ($1,'ANNOUNCEMENT') RETURNING *`, [courseId]);
            for (const userId of [request.authUser?.id, ...(b.participantIds || [])]) {
                await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, userId]);
            }
            const message = await client.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3) RETURNING *`, [conversation.rows[0].id, request.authUser?.id, b.body.trim()]);
            await client.query('COMMIT');
            return { conversation: conversation.rows[0], message: message.rows[0] };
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
exports.AnnouncementsController = AnnouncementsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AnnouncementsController.prototype, "announcements", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Teacher', 'Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('courseId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AnnouncementsController.prototype, "create", null);
exports.AnnouncementsController = AnnouncementsController = __decorate([
    (0, common_1.Controller)('courses/:courseId/announcements'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], AnnouncementsController);
let AnnouncementsAdminController = class AnnouncementsAdminController {
    db;
    constructor(db) {
        this.db = db;
    }
    async list() {
        const result = await this.db.query(`
      SELECT c.id,c.created_at,c.updated_at,
        coalesce((SELECT split_part(m.body,E'\n\n',2) FROM messages m WHERE m.conversation_id=c.id ORDER BY m.sent_at DESC LIMIT 1),'') AS content,
        coalesce((SELECT split_part(m.body,E'\n\n',1) FROM messages m WHERE m.conversation_id=c.id ORDER BY m.sent_at DESC LIMIT 1),'Announcement') AS title
      FROM conversations c
      WHERE c.kind='ANNOUNCEMENT'
      ORDER BY c.created_at DESC`);
        return result.rows;
    }
    async create(request, body) {
        if (!body.title?.trim() || !body.content?.trim())
            throw new common_1.BadRequestException('Announcement title and content are required.');
        const client = await this.db.connect();
        try {
            await client.query('BEGIN');
            const conversation = await client.query(`INSERT INTO conversations(kind) VALUES ('ANNOUNCEMENT') RETURNING *`);
            await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [conversation.rows[0].id, request.authUser?.id]);
            await client.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3)`, [conversation.rows[0].id, request.authUser?.id, `${body.title.trim()}\n\n${body.content.trim()}`]);
            await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'ANNOUNCEMENT_PUBLISHED','conversation',$2,$3)`, [request.authUser?.id, conversation.rows[0].id, { title: body.title.trim() }]);
            await client.query('COMMIT');
            return conversation.rows[0];
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async delete(id, request) {
        const r = await this.db.query(`DELETE FROM conversations WHERE id=$1 AND kind='ANNOUNCEMENT' RETURNING id`, [id]);
        if (!r.rows[0])
            throw new common_1.BadRequestException('Announcement not found.');
        await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'ANNOUNCEMENT_DELETED','conversation',$2,'{}')`, [request.authUser?.id, id]);
        return { deleted: true, id: r.rows[0].id };
    }
};
exports.AnnouncementsAdminController = AnnouncementsAdminController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AnnouncementsAdminController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AnnouncementsAdminController.prototype, "create", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AnnouncementsAdminController.prototype, "delete", null);
exports.AnnouncementsAdminController = AnnouncementsAdminController = __decorate([
    (0, common_1.Controller)('announcements'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], AnnouncementsAdminController);
let AuditController = class AuditController {
    db;
    constructor(db) {
        this.db = db;
    }
    list() { return this.db.query('SELECT a.*,u.email,u.display_name AS actor_name FROM audit_events a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT 500').then(r => r.rows); }
};
exports.AuditController = AuditController;
__decorate([
    (0, common_1.Get)(),
    (0, auth_decorators_1.Roles)('Admin', 'Administrator'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AuditController.prototype, "list", null);
exports.AuditController = AuditController = __decorate([
    (0, common_1.Controller)('audit-events'),
    __param(0, (0, common_1.Inject)(database_constants_1.DATABASE_POOL)),
    __metadata("design:paramtypes", [Function])
], AuditController);
//# sourceMappingURL=messaging.controller.js.map