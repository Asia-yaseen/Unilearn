import { SetMetadata } from '@nestjs/common'

export const PUBLIC_KEY = 'unilearn_public'
export const Public = () => SetMetadata(PUBLIC_KEY, true)

export const ROLES_KEY = 'unilearn_roles'
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles)
