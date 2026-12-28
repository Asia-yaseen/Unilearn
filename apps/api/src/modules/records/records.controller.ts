import { BadRequestException, Body, Controller, ForbiddenException, Get, Inject, Param, Patch, Post, Put, Req } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../../database/database.constants'
import { AuthenticatedRequest } from '../../auth/auth.guard'
import { Roles } from '../../auth/auth.decorators'

@Controller()
export class RecordsController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  @Get('student/attendance')
  @Roles('Student')
  async studentAttendance(@Req() request: AuthenticatedRequest) {
    return (await this.db.query(`
      SELECT c.id AS course_id,c.code,c.title,
        s.id AS session_id,s.session_at,s.topic,ar.status
      FROM enrollments e
      JOIN courses c ON c.id=e.course_id
      JOIN attendance_sessions s ON s.course_id=c.id
      JOIN attendance_records ar ON ar.session_id=s.id AND ar.student_id=$1
      WHERE e.student_id=$1 AND e.status='ACTIVE'
      ORDER BY s.session_at DESC`, [request.authUser?.id])).rows
  }

  @Get('student/results')
  @Roles('Student')
  async studentResults(@Req() request: AuthenticatedRequest) {
    return (await this.db.query(`
      SELECT r.*,c.code,c.title FROM results r
      JOIN enrollments e ON e.course_id=r.course_id AND e.student_id=$1 AND e.status='ACTIVE'
      JOIN courses c ON c.id=r.course_id
      WHERE r.student_id=$1 AND r.published_at IS NOT NULL
      ORDER BY r.published_at DESC`, [request.authUser?.id])).rows
  }

  @Get('admin/attendance-reports')
  @Roles('Admin', 'Administrator')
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
      ORDER BY c.title`)
    return result.rows
  }

  @Get('admin/results-reports')
  @Roles('Admin', 'Administrator')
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
      ORDER BY c.title`)
    return result.rows
  }

  @Get('courses/:courseId/attendance-sessions')
  sessions(@Param('courseId') courseId: string) {
    return this.db.query('SELECT * FROM attendance_sessions WHERE course_id=$1 ORDER BY session_at DESC', [courseId]).then(r => r.rows)
  }
  @Post('courses/:courseId/attendance-sessions')
  @Roles('Teacher', 'Admin', 'Administrator')
  async createSession(@Param('courseId') courseId: string, @Body() b: { teacherId: string; sessionAt: string; topic?: string }) {
    if (!b.teacherId || !b.sessionAt) throw new BadRequestException('Teacher and session time are required.')
    const r = await this.db.query(`INSERT INTO attendance_sessions(course_id,teacher_id,session_at,topic) VALUES ($1,$2,$3,$4) RETURNING *`, [courseId,b.teacherId,b.sessionAt,b.topic || ''])
    return r.rows[0]
  }
  @Put('attendance-sessions/:sessionId/records')
  @Roles('Teacher', 'Admin', 'Administrator')
  async saveAttendance(@Param('sessionId') sessionId: string, @Body() b: { recordedBy: string; records: Array<{ studentId: string; status: string }> }) {
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      for (const record of b.records || []) {
        await client.query(`INSERT INTO attendance_records(session_id,student_id,status,recorded_by)
          VALUES ($1,$2,$3,$4)
          ON CONFLICT (session_id,student_id) DO UPDATE SET status=EXCLUDED.status,recorded_by=EXCLUDED.recorded_by,updated_at=CURRENT_TIMESTAMP`, [sessionId,record.studentId,record.status,b.recordedBy])
      }
      await client.query('COMMIT')
      return this.db.query('SELECT * FROM attendance_records WHERE session_id=$1', [sessionId]).then(r => r.rows)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally { client.release() }
  }
  @Get('courses/:courseId/attendance')
  attendance(@Param('courseId') courseId: string) {
    return this.db.query(`SELECT ar.*, a.session_at,a.topic FROM attendance_records ar JOIN attendance_sessions a ON a.id=ar.session_id WHERE a.course_id=$1 ORDER BY a.session_at DESC`, [courseId]).then(r => r.rows)
  }
  @Get('courses/:courseId/results')
  results(@Param('courseId') courseId: string) {
    return this.db.query(`SELECT r.*,u.email,u.display_name FROM results r JOIN users u ON u.id=r.student_id WHERE r.course_id=$1 ORDER BY r.created_at DESC`, [courseId]).then(r => r.rows)
  }
  @Post('courses/:courseId/results')
  @Roles('Teacher', 'Admin', 'Administrator')
  async createResult(@Param('courseId') courseId: string, @Body() b: { studentId: string; activityType: string; activityId: string; score: number; maximumScore: number; actorId?: string }) {
    if (!b.studentId || !b.activityType) throw new BadRequestException('Student and assessment type are required.')
    if (!Number.isFinite(Number(b.score)) || !Number.isFinite(Number(b.maximumScore)) || Number(b.maximumScore) <= 0 || Number(b.score) < 0 || Number(b.score) > Number(b.maximumScore)) {
      throw new BadRequestException('Score must be between zero and maximum marks.')
    }
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const r = await client.query(`INSERT INTO results(course_id,student_id,activity_type,activity_id,score,maximum_score,published_at)
        VALUES ($1,$2,$3,COALESCE($4, gen_random_uuid()),$5,$6,CURRENT_TIMESTAMP) RETURNING *`, [courseId,b.studentId,b.activityType,b.activityId || null,b.score,b.maximumScore])
      await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES ($1,'RESULT_PUBLISHED','result',$2,$3)`, [b.actorId || null,r.rows[0].id,{ score: b.score }])
      await client.query('COMMIT')
      return r.rows[0]
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }
  @Patch('results/:resultId')
  @Roles('Teacher', 'Admin', 'Administrator')
  async correctResult(@Param('resultId') id: string, @Body() b: { score: number; actorId?: string }) {
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      const r = await client.query('UPDATE results SET score=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *', [b.score,id])
      await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES ($1,'RESULT_CORRECTED','result',$2,$3)`, [b.actorId || null,id,{ score: b.score }])
      await client.query('COMMIT')
      return r.rows[0]
    } catch (error) { await client.query('ROLLBACK'); throw error } finally { client.release() }
  }
  @Get('students/:studentId/progress-report')
  async progress(@Param('studentId') studentId: string, @Req() request: AuthenticatedRequest) {
    const user = request.authUser
    const isStaff = user?.roles?.some(role => /^(Admin|Administrator|Teacher)$/i.test(role))
    if (!isStaff && user?.id !== studentId) {
      throw new ForbiddenException('You cannot access another student progress report.')
    }
    const [results, attendance] = await Promise.all([
      this.db.query(`SELECT r.*, c.code,c.title FROM results r JOIN courses c ON c.id=r.course_id WHERE r.student_id=$1 AND r.published_at IS NOT NULL`, [studentId]),
      this.db.query(`SELECT ar.status,count(*)::int AS count FROM attendance_records ar WHERE ar.student_id=$1 GROUP BY ar.status`, [studentId]),
    ])
    return { studentId, results: results.rows, attendance: attendance.rows }
  }
}
