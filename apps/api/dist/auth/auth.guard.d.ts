import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Pool } from 'pg';
import { AuthService } from './auth.service';
export type AuthenticatedRequest = {
    headers: Record<string, string | string[] | undefined>;
    authUser?: {
        id: string;
        email: string;
        displayName: string;
        roles: string[];
        status: string;
    };
};
export declare class AuthGuard implements CanActivate {
    private readonly reflector;
    private readonly authService;
    private readonly pool;
    constructor(reflector: Reflector, authService: AuthService, pool: Pool);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
