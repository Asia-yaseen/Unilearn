import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Pool } from 'pg'
import { DATABASE_POOL } from '../database/database.constants'
import { AuthService } from './auth.service'
import { PUBLIC_KEY } from './auth.decorators'

export type AuthenticatedRequest = {
  headers: Record<string, string | string[] | undefined>
  authUser?: { id: string; email: string; displayName: string; roles: string[]; status: string }
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async canActivate(context: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [context.getHandler(), context.getClass()])) {
      return true
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const cookieHeader = Array.isArray(request.headers.cookie) ? request.headers.cookie.join(';') : request.headers.cookie
    const session = this.authService.readSessionCookie(cookieHeader)
    if (!session) throw new UnauthorizedException('Authentication is required.')

    const result = await this.pool.query(
      `SELECT u.id,u.email,u.display_name,u.status,
              COALESCE(array_agg(r.name ORDER BY r.name) FILTER (WHERE r.id IS NOT NULL), ARRAY[]::varchar[]) AS roles
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id=u.id
       LEFT JOIN roles r ON r.id=ur.role_id
       WHERE u.id=$1
       GROUP BY u.id`,
      [session.sub],
    )
    const user = result.rows[0]
    if (!user || String(user.status).toUpperCase() !== 'ACTIVE') {
      throw new UnauthorizedException('Account is inactive or unavailable.')
    }
    request.authUser = {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      roles: user.roles,
      status: user.status,
    }
    request.headers['x-user-id'] = user.id
    return true
  }
}
