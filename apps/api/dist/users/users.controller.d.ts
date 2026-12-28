import type { Pool } from 'pg';
import type { AuthenticatedRequest } from '../auth/auth.guard';
export declare class UsersController {
    private readonly pool;
    constructor(pool: Pool);
    myProfile(request: AuthenticatedRequest): Promise<{
        profile: any;
        enrollments: any[];
    }>;
    private requireAdministrator;
    private requireStaff;
    getStudents(): Promise<any[]>;
    getStudentProfile(id: string): Promise<{
        profile: any;
        enrollments: any[];
        results: any[];
        attendance: any[];
    }>;
    getTeacherProfile(id: string): Promise<any>;
    getEnrollments(userId?: string): Promise<any[]>;
    getTeacherDepartmentRequests(userId?: string): Promise<any[]>;
    reviewTeacherDepartmentRequest(id: string, userId: string | undefined, body: {
        status?: string;
    }): Promise<any>;
    createEnrollment(request: AuthenticatedRequest, body: Record<string, unknown>): Promise<any>;
    updateEnrollment(id: string, request: AuthenticatedRequest, body: Record<string, unknown>): Promise<any>;
    deleteEnrollment(id: string, userId?: string): Promise<{
        deleted: boolean;
        id: any;
    }>;
    getDatabaseModels(): Promise<{
        database: string;
        models: {
            name: string;
            count: number;
        }[];
    }>;
    getUsers(): Promise<any[]>;
    createUser(request: AuthenticatedRequest, body: {
        email?: string;
        displayName?: string;
        password?: string;
        role?: string;
    }): Promise<any>;
    updateUser(id: string, request: AuthenticatedRequest, body: {
        displayName?: string;
        email?: string;
        status?: string;
        password?: string;
    }): Promise<any>;
}
