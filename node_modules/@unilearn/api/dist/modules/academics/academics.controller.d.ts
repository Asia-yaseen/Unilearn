import type { Pool } from 'pg';
import type { AuthenticatedRequest } from '../../auth/auth.guard';
export declare class DepartmentsController {
    private readonly db;
    constructor(db: Pool);
    list(): Promise<any[]>;
    create(request: AuthenticatedRequest, b: {
        name: string;
        code: string;
        description?: string;
        status?: string;
    }): Promise<any>;
    associated(id: string): Promise<{
        courses: any[];
        teachers: any[];
        students: any[];
    }>;
    update(id: string, request: AuthenticatedRequest, b: {
        name?: string;
        code?: string;
        description?: string;
        status?: string;
    }): Promise<any>;
    delete(id: string, request: AuthenticatedRequest): Promise<{
        deleted: boolean;
        id: any;
    }>;
}
export declare class SemestersController {
    private readonly db;
    constructor(db: Pool);
    list(): Promise<any[]>;
    create(request: AuthenticatedRequest, b: {
        name: string;
        startsOn: string;
        endsOn: string;
        academicYear?: string;
        semesterNumber?: number;
        enrollmentDeadline?: string;
        status?: string;
    }): Promise<any>;
    update(id: string, request: AuthenticatedRequest, b: {
        name?: string;
        startsOn?: string;
        endsOn?: string;
        academicYear?: string;
        semesterNumber?: number;
        enrollmentDeadline?: string;
        status?: string;
    }): Promise<any>;
    delete(id: string, request: AuthenticatedRequest): Promise<{
        deleted: boolean;
        id: any;
    }>;
}
export declare class CoursesController {
    private readonly db;
    constructor(db: Pool);
    listOfferings(request: AuthenticatedRequest): Promise<any[]>;
    myEnrollments(request: AuthenticatedRequest): Promise<any[]>;
    private requireAdministrator;
    list(): Promise<any[]>;
    find(id: string): Promise<any>;
    create(request: AuthenticatedRequest, b: {
        departmentId: string;
        semesterId: string;
        code: string;
        title: string;
        description?: string;
        capacity?: number;
    }): Promise<any>;
    update(id: string, request: AuthenticatedRequest, b: {
        departmentId?: string;
        semesterId?: string;
        code?: string;
        title?: string;
        description?: string;
        status?: string;
        capacity?: number;
    }): Promise<any>;
    delete(id: string, request: AuthenticatedRequest): Promise<{
        deleted: boolean;
        id: any;
    }>;
    assignTeacher(courseId: string, userId: string | undefined, b: {
        userId: string;
    }): Promise<{
        courseId: string;
        userId: string;
    }>;
    unassignTeacher(courseId: string, teacherId: string, userId?: string): Promise<{
        courseId: string;
        teacherId: string;
    }>;
    listTeachers(courseId: string): Promise<any[]>;
    enroll(courseId: string, request: AuthenticatedRequest, b: {
        studentId?: string;
    }): Promise<any>;
    listEnrollments(courseId: string): Promise<any[]>;
    withdraw(courseId: string, request: AuthenticatedRequest): Promise<any>;
    joinWaitlist(courseId: string, request: AuthenticatedRequest): Promise<any>;
    leaveWaitlist(courseId: string, request: AuthenticatedRequest): Promise<any>;
    myWaitlist(request: AuthenticatedRequest): Promise<any[]>;
}
