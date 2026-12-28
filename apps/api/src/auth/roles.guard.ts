import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { ROLES_KEY } from './auth.decorators'
import type { AuthenticatedRequest } from './auth.guard'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [context.getHandler(), context.getClass()])
    if (!roles?.length) return true
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const allowed = request.authUser?.roles?.some(role => roles.includes(role))
    if (!allowed) throw new ForbiddenException('You do not have permission to access this resource.')
    return true
  }
}
