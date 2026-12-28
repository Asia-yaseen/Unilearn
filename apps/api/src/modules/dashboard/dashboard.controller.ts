import { BadRequestException, Body, Controller, ForbiddenException, Get, Headers, Inject, Patch, Req } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../../database/database.constants'
import { Roles } from '../../auth/auth.decorators'
import type { AuthenticatedRequest } from '../../auth/auth.guard'

@Controller('admin/dashboard')
@Roles('Admin', 'Administrator')
export class DashboardController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  private async requireAdministrator(userId?: string) {
    if (!userId) throw new ForbiddenException('Administrator access is required.')
    const result = await this.db.query(`
      SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1 AND r.name IN ('Admin', 'Administrator')
    `, [userId])
    if (!result.rows.length) throw new ForbiddenException('Administrator access is required.')
  }

  @Get()
  async summary(@Headers('x-user-id') userId: string | undefined) {
    await this.requireAdministrator(userId)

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
    ])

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
    }
  }
}

@Controller('settings')
@Roles('Admin', 'Administrator')
export class SettingsController {
  constructor(@Inject(DATABASE_POOL) private readonly db: Pool) {}

  @Get()
  async get() {
    const result = await this.db.query('SELECT key,value,updated_at FROM system_settings ORDER BY key')
    return result.rows.reduce((settings, row) => {
      settings[row.key] = row.value
      return settings
    }, {} as Record<string, unknown>)
  }

  @Patch()
  async update(@Req() request: AuthenticatedRequest, @Body() body: {
    general?: { institutionName?: string; theme?: string; maintenanceMode?: boolean }
    academic?: { passingGrade?: number; defaultMaxEnrollment?: number }
  }) {
    const client = await this.db.connect()
    try {
      await client.query('BEGIN')
      if (body.general) {
        await client.query(`INSERT INTO system_settings(key,value,updated_at)
          VALUES ('general',$1,CURRENT_TIMESTAMP)
          ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=CURRENT_TIMESTAMP`,
          [JSON.stringify(body.general)])
      }
      if (body.academic) {
        if (body.academic.passingGrade !== undefined && (body.academic.passingGrade < 0 || body.academic.passingGrade > 100)) {
          throw new BadRequestException('Passing grade must be between 0 and 100.')
        }
        if (body.academic.defaultMaxEnrollment !== undefined && (!Number.isInteger(body.academic.defaultMaxEnrollment) || body.academic.defaultMaxEnrollment <= 0)) {
          throw new BadRequestException('Maximum enrollment must be a positive whole number.')
        }
        await client.query(`INSERT INTO system_settings(key,value,updated_at)
          VALUES ('academic',$1,CURRENT_TIMESTAMP)
          ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=CURRENT_TIMESTAMP`,
          [JSON.stringify(body.academic)])
      }
      await client.query(`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata)
        VALUES ($1,'SYSTEM_SETTINGS_UPDATED','settings','00000000-0000-0000-0000-000000000000',$2)`,
        [request.authUser?.id, JSON.stringify({ keys: Object.keys(body) })])
      await client.query('COMMIT')
      return this.get()
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
}
