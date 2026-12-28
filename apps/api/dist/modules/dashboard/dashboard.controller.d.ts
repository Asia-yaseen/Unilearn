import type { Pool } from 'pg';
import type { AuthenticatedRequest } from '../../auth/auth.guard';
export declare class DashboardController {
    private readonly db;
    constructor(db: Pool);
    private requireAdministrator;
    summary(userId: string | undefined): Promise<{
        totals: {
            departments: number;
            registeredStudents: number;
            activeTeachers: number;
            courses: number;
            semesters: number;
            activeCourseOfferings: number;
        };
        enrollments: {
            status: any;
            count: number;
        }[];
        attendance: {
            status: any;
            count: number;
        }[];
        academicPerformance: {
            publishedResults: number;
            averagePercentage: number;
            highestPercentage: number;
        };
    }>;
}
export declare class SettingsController {
    private readonly db;
    constructor(db: Pool);
    get(): Promise<any>;
    update(request: AuthenticatedRequest, body: {
        general?: {
            institutionName?: string;
            theme?: string;
            maintenanceMode?: boolean;
        };
        academic?: {
            passingGrade?: number;
            defaultMaxEnrollment?: number;
        };
    }): Promise<any>;
}
