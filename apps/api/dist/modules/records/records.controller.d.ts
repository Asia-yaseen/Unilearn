import type { Pool } from 'pg';
import { AuthenticatedRequest } from '../../auth/auth.guard';
export declare class RecordsController {
    private readonly db;
    constructor(db: Pool);
    studentAttendance(request: AuthenticatedRequest): Promise<any[]>;
    studentResults(request: AuthenticatedRequest): Promise<any[]>;
    attendanceReports(): Promise<any[]>;
    resultsReports(): Promise<any[]>;
    sessions(courseId: string): Promise<any[]>;
    createSession(courseId: string, b: {
        teacherId: string;
        sessionAt: string;
        topic?: string;
    }): Promise<any>;
    saveAttendance(sessionId: string, b: {
        recordedBy: string;
        records: Array<{
            studentId: string;
            status: string;
        }>;
    }): Promise<any[]>;
    attendance(courseId: string): Promise<any[]>;
    results(courseId: string): Promise<any[]>;
    createResult(courseId: string, b: {
        studentId: string;
        activityType: string;
        activityId: string;
        score: number;
        maximumScore: number;
        actorId?: string;
    }): Promise<any>;
    correctResult(id: string, b: {
        score: number;
        actorId?: string;
    }): Promise<any>;
    progress(studentId: string, request: AuthenticatedRequest): Promise<{
        studentId: string;
        results: any[];
        attendance: any[];
    }>;
}
