import { Global, Module } from '@nestjs/common'
import { Pool } from 'pg'
import { DATABASE_POOL } from './database.constants'

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_POOL,
      useFactory: () => {
        const connectionString = process.env.DATABASE_URL?.replace('?schema=public', '')
        if (!connectionString) {
          throw new Error('DATABASE_URL is required')
        }
        return new Pool({ connectionString })
      },
    },
  ],
  exports: [DATABASE_POOL],
})
export class DatabaseModule {}
