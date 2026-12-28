import type { Pool } from 'pg';
export declare class AuthService {
    private readonly pool;
    private readonly logger;
    constructor(pool: Pool);
    private sessionSecret;
    createSessionCookie(user: {
        id: string;
        roles?: string[];
        role?: string;
    }): string;
    clearSessionCookie(): string;
    readSessionCookie(cookieHeader?: string): {
        sub?: string;
        exp?: number;
    } | null;
    signup(fullName: string, email: string, role: string, password: string, departmentId?: string): Promise<{
        id: any;
        email: any;
        displayName: any;
        registrationNumber: string | null;
        role: string;
        status: string;
        createdAt: any;
    }>;
    login(email: string, password: string): Promise<{
        id: any;
        email: any;
        displayName: any;
        roles: any;
        status: any;
    }>;
    requestPasswordReset(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, newPassword: string): Promise<{
        message: string;
    }>;
}
