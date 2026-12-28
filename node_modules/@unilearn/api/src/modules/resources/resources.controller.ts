import { BadRequestException, Body, Controller, ForbiddenException, Get, Inject, Param, Patch, Post, Query, Req, StreamableFile } from '@nestjs/common'
import { createReadStream, existsSync } from 'fs'
import { resolve, basename } from 'path'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../../database/database.constants'
import { AuthenticatedRequest } from '../../auth/auth.guard'
import { Roles } from '../../auth/auth.decorators'

@Controller('resources')
export class ResourcesController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  private async requireResourceAccess(resource: any, user?: AuthenticatedRequest['authUser']) {
    const roles = user?.roles || []
    if (roles.some(role => /^(Admin|Administrator)$/i.test(role))) return
    if (!resource.course_id) {
      if (roles.some(role => /^Teacher$/i.test(role)) || roles.some(role => /^Student$/i.test(role))) return
      throw new ForbiddenException('Resource is not available.')
    }
    if (roles.some(role => /^Teacher$/i.test(role))) {
      const assigned = await this.db.query('SELECT 1 FROM course_teachers WHERE course_id=$1 AND user_id=$2', [resource.course_id, user?.id])
      if (assigned.rows.length) return
    }
    if (roles.some(role => /^Student$/i.test(role))) {
      const enrolled = await this.db.query(`SELECT 1 FROM enrollments WHERE course_id=$1 AND student_id=$2 AND status='ACTIVE'`, [resource.course_id, user?.id])
      if (enrolled.rows.length) return
    }
    throw new ForbiddenException('Resource is not available for your account.')
  }

  @Get()
  search(@Query() q: Record<string, string>, @Req() request: AuthenticatedRequest) {
    const user = request.authUser
    const roles = user?.roles || []
    const isAdmin = roles.some(role => /^(Admin|Administrator)$/i.test(role))
    const isTeacher = roles.some(role => /^Teacher$/i.test(role))
    const isStudent = roles.some(role => /^Student$/i.test(role))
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
        ORDER BY r.created_at DESC`, [q.search || '', (q.type || '').toUpperCase(), user?.id]).then(r => r.rows)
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
        ORDER BY r.created_at DESC`, [q.search || '', (q.type || '').toUpperCase(), user?.id]).then(r => r.rows)
    }
    if (!isAdmin) return Promise.resolve([])
    return this.db.query(`SELECT r.*, d.name AS department_name, c.title AS course_name,
      u.display_name AS uploaded_by
      FROM resources r
      JOIN departments d ON d.id=r.department_id
      LEFT JOIN courses c ON c.id=r.course_id
      LEFT JOIN users u ON u.id=r.owner_id
      WHERE ($1='' OR r.title ILIKE '%' || $1 || '%' OR r.resource_type=$2)
      ORDER BY r.created_at DESC`, [q.search || '', (q.type || '').toUpperCase()]).then(r => r.rows)
  }
  @Post()
  @Roles('Admin', 'Administrator', 'Teacher')
  async create(@Body() b: { ownerId: string; departmentId: string; courseId?: string; title: string; resourceType: string; storageKey: string; classification?: string }) {
    if (!b.ownerId || !b.departmentId || !b.title?.trim() || !b.resourceType?.trim() || !b.storageKey?.trim()) throw new BadRequestException('Resource metadata is required.')
    const r = await this.db.query(`INSERT INTO resources(owner_id,department_id,course_id,title,resource_type,storage_key,classification)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [b.ownerId,b.departmentId,b.courseId || null,b.title.trim(),b.resourceType.toUpperCase(),b.storageKey,b.classification || 'COURSE'])
    return r.rows[0]
  }
  @Get(':id')
  async find(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const resource = await this.db.query('SELECT * FROM resources WHERE id=$1', [id])
    if (!resource.rows[0]) throw new ForbiddenException('Resource is not available.')
    await this.requireResourceAccess(resource.rows[0], request.authUser)
    return resource.rows[0]
  }
  @Patch(':id')
  @Roles('Admin', 'Administrator', 'Teacher')
  async update(@Param('id') id: string, @Body() b: { title?: string; classification?: string }) {
    const r = await this.db.query('UPDATE resources SET title=COALESCE($1,title), classification=COALESCE($2,classification), updated_at=CURRENT_TIMESTAMP WHERE id=$3 RETURNING *', [b.title, b.classification, id])
    return r.rows[0]
  }
  @Post(':id/publish')
  @Roles('Admin', 'Administrator', 'Teacher')
  publish(@Param('id') id: string) { return this.db.query('UPDATE resources SET published_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0]) }
  @Post(':id/revoke')
  @Roles('Admin', 'Administrator', 'Teacher')
  revoke(@Param('id') id: string) { return this.db.query('UPDATE resources SET published_at=NULL WHERE id=$1 RETURNING *', [id]).then(r => r.rows[0]) }
  @Get(':id/download')
  async download(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const result = await this.db.query(`SELECT id,title,storage_key,resource_type,course_id,mime_type,original_name
      FROM resources WHERE id=$1`, [id])
    if (!result.rows[0]) throw new ForbiddenException('Resource is not available.')
    await this.requireResourceAccess(result.rows[0], request.authUser)
    const storageKey = String(result.rows[0].storage_key || '')
    if (storageKey.startsWith('uploads/')) {
      const filePath = resolve(process.cwd(), storageKey)
      if (existsSync(filePath)) {
        return new StreamableFile(createReadStream(filePath), {
          type: result.rows[0].mime_type || 'application/octet-stream',
          disposition: `attachment; filename="${basename(result.rows[0].original_name || result.rows[0].title)}"`,
        })
      }
    }
    throw new ForbiddenException('The uploaded file is not available.')
  }
}
