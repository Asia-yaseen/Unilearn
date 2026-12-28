import { Controller, Get, Inject } from '@nestjs/common'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../database/database.constants'
import { Public } from '../auth/auth.decorators'

@Controller('health')
export class HealthController {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  @Get()
  @Public()
  async getHealth() {
    const database = await this.pool.query('SELECT current_database() AS name')
    return { status: 'ok', database: database.rows[0].name }
  }
}
