import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Inject, Param, Post, Req } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../../database/database.constants'
import { AuthenticatedRequest } from '../../auth/auth.guard'
import { Roles } from '../../auth/auth.decorators'

@Controller('conversations')
export class MessagingController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  @Post('student/courses/:courseId/private-chat')
  @Roles('Student')
  async studentPrivateChat(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest) {
    const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId,request.authUser?.id])
    if (!enrolled.rows.length) throw new ForbiddenException('You are not enrolled in this course.')
    const teacher = await this.db.query(`SELECT user_id FROM course_teachers WHERE course_id=$1 LIMIT 1`, [courseId])
    if (!teacher.rows[0]) throw new BadRequestException('No teacher is assigned to this course.')
    const teacherId = teacher.rows[0].user_id
    const existing = await this.db.query(`
      SELECT c.id FROM conversations c
      JOIN conversation_participants p1 ON p1.conversation_id=c.id AND p1.user_id=$2 AND p1.left_at IS NULL
      JOIN conversation_participants p2 ON p2.conversation_id=c.id AND p2.user_id=$3 AND p2.left_at IS NULL
      WHERE c.course_id=$1 AND c.kind='DIRECT' LIMIT 1`, [courseId,request.authUser?.id,teacherId])
    if (existing.rows[0]) return existing.rows[0]
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const conversation = await client.query(`INSERT INTO conversations(course_id,kind) VALUES ($1,'DIRECT') RETURNING *`, [courseId])
      await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2),($1,$3) ON CONFLICT DO NOTHING`,
        [conversation.rows[0].id,request.authUser?.id,teacherId])
      await client.query('COMMIT')
      return conversation.rows[0]
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }
  @Get()
  list(@Req() request: AuthenticatedRequest) {
    return this.db.query(`SELECT c.* FROM conversations c
      JOIN conversation_participants cp ON cp.conversation_id=c.id
      WHERE cp.user_id=$1 AND cp.left_at IS NULL
      ORDER BY c.updated_at DESC`, [request.authUser?.id]).then(r => r.rows)
  }
  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() b: { courseId?: string; kind?: string; participantIds?: string[] }) {
    const kind = b.kind || 'COURSE_GROUP'
    if (!['DIRECT','COURSE_GROUP','ANNOUNCEMENT'].includes(kind)) throw new BadRequestException('Invalid conversation type.')
    if (b.courseId) {
      const roles = request.authUser?.roles || []
      if (roles.some(role => /^Student$/i.test(role))) {
        const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [b.courseId,request.authUser?.id])
        if (!enrolled.rows.length) throw new ForbiddenException('You are not enrolled in this course.')
      } else if (roles.some(role => /^Teacher$/i.test(role))) {
        const assigned = await this.db.query(`SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2`, [b.courseId,request.authUser?.id])
        if (!assigned.rows.length) throw new ForbiddenException('You are not assigned to this course.')
      }
    }
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const conversation = await client.query('INSERT INTO conversations(course_id,kind) VALUES ($1,$2) RETURNING *', [b.courseId || null,kind])
      await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
        [conversation.rows[0].id,request.authUser?.id])
      for (const userId of b.participantIds || []) {
        if (b.courseId) {
          const authorized = await client.query(`
            SELECT 1 FROM (
              SELECT student_id AS user_id FROM enrollments WHERE course_id=$1 AND status='ACTIVE'
              UNION
              SELECT user_id FROM course_teachers WHERE course_id=$1
            ) participants WHERE user_id=$2`, [b.courseId,userId])
          if (!authorized.rows.length) throw new ForbiddenException('Participant is not authorized for this course.')
        }
        await client.query('INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [conversation.rows[0].id,userId])
      }
      await client.query('COMMIT')
      return conversation.rows[0]
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }
  @Get(':conversationId/messages')
  async messages(@Param('conversationId') id: string, @Req() request: AuthenticatedRequest) {
    const member = await this.db.query(`SELECT 1 FROM conversation_participants
      WHERE conversation_id=$1 AND user_id=$2 AND left_at IS NULL`, [id,request.authUser?.id])
    if (!member.rows.length) throw new ForbiddenException('You are not a participant in this conversation.')
    return this.db.query(`SELECT m.*,u.display_name AS sender_name FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.conversation_id=$1 ORDER BY m.sent_at`, [id]).then(r => r.rows)
  }
  @Post(':conversationId/messages')
  async send(@Param('conversationId') id: string, @Req() request: AuthenticatedRequest, @Body() b: { body: string }) {
    if (!b.body?.trim()) throw new BadRequestException('Message body is required.')
    const member = await this.db.query(`SELECT 1 FROM conversation_participants WHERE conversation_id=$1 AND user_id=$2 AND left_at IS NULL`, [id,request.authUser?.id])
    if (!member.rows.length) throw new BadRequestException('Sender is not an active conversation participant.')
    const r = await this.db.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3) RETURNING *`, [id,request.authUser?.id,b.body.trim()])
    await this.db.query('UPDATE conversations SET updated_at=CURRENT_TIMESTAMP WHERE id=$1', [id])
    return r.rows[0]
  }
}

@Controller('courses/:courseId/announcements')
export class AnnouncementsController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}
  @Get()
  async announcements(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest) {
    const roles = request.authUser?.roles || []
    if (roles.some(role => /^Student$/i.test(role))) {
      const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [courseId,request.authUser?.id])
      if (!enrolled.rows.length) throw new ForbiddenException('You are not enrolled in this course.')
    }
    return this.db.query(`SELECT c.*, m.body AS latest_message FROM conversations c
      LEFT JOIN LATERAL (SELECT body FROM messages WHERE conversation_id=c.id ORDER BY sent_at DESC LIMIT 1) m ON true
      WHERE c.course_id=$1 AND c.kind='ANNOUNCEMENT' ORDER BY c.updated_at DESC`, [courseId]).then(r => r.rows)
  }
  @Post()
  @Roles('Teacher','Admin','Administrator')
  async create(@Param('courseId') courseId: string, @Req() request: AuthenticatedRequest, @Body() b: { body: string; participantIds?: string[] }) {
    if (!b.body?.trim()) throw new BadRequestException('Announcement text is required.')
    const roles=request.authUser?.roles||[]
    if (roles.some(role=>/^Teacher$/i.test(role))) {
      const assigned=await this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2',[courseId,request.authUser?.id])
      if (!assigned.rows.length) throw new ForbiddenException('You are not assigned to this course.')
    }
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const conversation = await client.query(`INSERT INTO conversations(course_id,kind) VALUES ($1,'ANNOUNCEMENT') RETURNING *`, [courseId])
      for (const userId of [request.authUser?.id, ...(b.participantIds || [])]) {
        await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [conversation.rows[0].id,userId])
      }
      const message = await client.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3) RETURNING *`, [conversation.rows[0].id,request.authUser?.id,b.body.trim()])
      await client.query('COMMIT')
      return { conversation: conversation.rows[0], message: message.rows[0] }
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }
}

@Controller('announcements')
export class AnnouncementsAdminController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  @Get()
  @Roles('Admin', 'Administrator')
  async list() {
    const result = await this.db.query(`
      SELECT c.id,c.created_at,c.updated_at,
        coalesce((SELECT split_part(m.body,E'\n\n',2) FROM messages m WHERE m.conversation_id=c.id ORDER BY m.sent_at DESC LIMIT 1),'') AS content,
        coalesce((SELECT split_part(m.body,E'\n\n',1) FROM messages m WHERE m.conversation_id=c.id ORDER BY m.sent_at DESC LIMIT 1),'Announcement') AS title
      FROM conversations c
      WHERE c.kind='ANNOUNCEMENT'
      ORDER BY c.created_at DESC`)
    return result.rows
  }

  @Post()
  @Roles('Admin', 'Administrator')
  async create(@Req() request: AuthenticatedRequest, @Body() body: { title?: string; content?: string }) {
    if (!body.title?.trim() || !body.content?.trim()) throw new BadRequestException('Announcement title and content are required.')
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const conversation = await client.query(`INSERT INTO conversations(kind) VALUES ('ANNOUNCEMENT') RETURNING *`)
      await client.query(`INSERT INTO conversation_participants(conversation_id,user_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
        [conversation.rows[0].id, request.authUser?.id])
      await client.query(`INSERT INTO messages(conversation_id,sender_id,body) VALUES ($1,$2,$3)`,
        [conversation.rows[0].id, request.authUser?.id, `${body.title.trim()}\n\n${body.content.trim()}`])
      await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'ANNOUNCEMENT_PUBLISHED','conversation',$2,$3)`,
        [request.authUser?.id, conversation.rows[0].id, { title: body.title.trim() }])
      await client.query('COMMIT')
      return conversation.rows[0]
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }

  @Delete(':id')
  @Roles('Admin', 'Administrator')
  async delete(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const r = await this.db.query(`DELETE FROM conversations WHERE id=$1 AND kind='ANNOUNCEMENT' RETURNING id`, [id])
    if (!r.rows[0]) throw new BadRequestException('Announcement not found.')
    await this.db.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
      VALUES ($1,'ANNOUNCEMENT_DELETED','conversation',$2,'{}')`,
      [request.authUser?.id, id])
    return { deleted: true, id: r.rows[0].id }
  }
}

@Controller('audit-events')
export class AuditController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}
  @Get()
  @Roles('Admin', 'Administrator')
  list() { return this.db.query('SELECT a.*,u.email,u.display_name AS actor_name FROM audit_events a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT 500').then(r => r.rows) }
}
