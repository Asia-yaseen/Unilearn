import { AuthService } from './auth.service';
import { AuthenticatedRequest } from './auth.guard';
type HttpResponse = {
    setHeader(name: string, value: string): unknown;
};
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    signup(body: {
        fullName?: string;
        email?: string;
        role?: string;
        password?: string;
        departmentId?: string;
    }, response: HttpResponse): Promise<{
        user: {
            id: any;
            email: any;
            displayName: any;
            registrationNumber: string | null;
            role: string;
            status: string;
            createdAt: any;
        };
    }>;
    login(body: {
        email?: string;
        password?: string;
    }, response: HttpResponse): Promise<{
        user: {
            id: any;
            email: any;
            displayName: any;
            roles: any;
            status: any;
        };
    }>;
    logout(response: HttpResponse): {
        message: string;
    };
    session(request: AuthenticatedRequest): {
        user: {
            id: string;
            email: string;
            displayName: string;
            roles: string[];
            status: string;
        } | undefined;
    };
    requestPasswordReset(body: {
        email?: string;
    }): Promise<{
        message: string;
    }>;
    resetPassword(body: {
        token?: string;
        password?: string;
    }): Promise<{
        message: string;
    }>;
}
export {};
