import type { Pool } from 'pg';
export declare class TeacherController {
    private readonly db;
    constructor(db: Pool);
    private teacher;
    private assignedCourse;
    private ownedAssignment;
    departments(userId?: string): Promise<any[]>;
    departmentRequest(userId?: string): Promise<any>;
    requestDepartment(userId: string | undefined, body: {
        departmentId?: string;
    }): Promise<any>;
    profile(userId?: string): Promise<any>;
    updateProfile(userId?: string, body?: {
        displayName?: string;
        email?: string;
    }): Promise<any>;
    courses(userId?: string): Promise<any[]>;
    students(userId: string | undefined, courseId: string): Promise<any[]>;
    resources(userId: string | undefined, courseId: string): Promise<any[]>;
    createResource(userId: string | undefined, courseId: string, body: {
        title: string;
        resourceType: string;
        storageKey: string;
        classification?: string;
    }): Promise<any>;
    createResources(userId: string | undefined, courseId: string, body: {
        files: {
            title: string;
            resourceType?: string;
            storageKey: string;
            classification?: string;
        }[];
    }): Promise<{
        uploaded: number;
        resources: any[];
    }>;
    uploadResources(userId: string | undefined, courseId: string, files: Express.Multer.File[]): Promise<{
        uploaded: number;
        resources: any[];
    }>;
    updateResource(userId: string | undefined, resourceId: string, body: {
        title?: string;
        published?: boolean;
    }): Promise<any>;
    deleteResource(userId: string | undefined, resourceId: string): Promise<{
        deleted: boolean;
        id: any;
    }>;
    createAssignment(userId: string | undefined, courseId: string, body: {
        title: string;
        instructions?: string;
        deadlineAt: string;
        maximumScore: number;
        submissionPolicy?: string;
    }): Promise<any>;
    assignments(userId: string | undefined, courseId: string): Promise<any[]>;
    updateAssignment(userId: string | undefined, assignmentId: string, body: {
        title?: string;
        instructions?: string;
        deadlineAt?: string;
        maximumScore?: number;
        submissionPolicy?: string;
        published?: boolean;
    }): Promise<any>;
    deleteAssignment(userId: string | undefined, assignmentId: string): Promise<{
        deleted: boolean;
        id: any;
    }>;
    submissions(userId: string | undefined, assignmentId: string): Promise<any[]>;
    grade(userId: string | undefined, submissionId: string, body: {
        score: number;
        feedback?: string;
    }): Promise<any>;
    quizzes(userId: string | undefined, courseId: string): Promise<any[]>;
    createQuiz(userId: string | undefined, courseId: string, body: {
        title: string;
        startsAt: string;
        endsAt: string;
        maximumScore: number;
        timeLimitMinutes?: number;
        questions?: any[];
    }): Promise<any>;
    updateQuiz(userId: string | undefined, quizId: string, body: {
        title?: string;
        startsAt?: string;
        endsAt?: string;
        maximumScore?: number;
        timeLimitMinutes?: number;
        published?: boolean;
    }): Promise<any>;
    deleteQuiz(userId: string | undefined, quizId: string): Promise<{
        deleted: boolean;
        id: any;
    }>;
    quizAttempts(userId: string | undefined, quizId: string): Promise<any[]>;
    attendance(userId: string | undefined, courseId: string): Promise<any[]>;
    recordAttendance(userId: string | undefined, courseId: string, body: {
        sessionAt: string;
        attendanceOpensAt?: string;
        attendanceClosesAt?: string;
        topic?: string;
        records: {
            studentId: string;
            status: string;
        }[];
    }): Promise<any>;
    results(userId: string | undefined, courseId: string): Promise<any[]>;
    publishResult(userId: string | undefined, courseId: string, body: {
        studentId: string;
        activityType: string;
        activityId: string;
        score: number;
        maximumScore: number;
    }): Promise<any>;
    correctResult(userId: string | undefined, resultId: string, body: {
        score: number;
        maximumScore?: number;
        feedback?: string;
    }): Promise<any>;
    resultCorrections(userId: string | undefined, resultId: string): Promise<any[]>;
    report(userId: string | undefined, courseId: string, studentId: string): Promise<{
        student: any;
        attendance: any;
        assignmentAverage: any;
        quizAverage: any;
        resultAverage: any;
    }>;
    conversations(userId: string | undefined, courseId: string): Promise<any[]>;
    announcements(userId: string | undefined, courseId: string): Promise<any[]>;
    publishAnnouncement(userId: string | undefined, courseId: string, body: {
        title?: string;
        content?: string;
    }): Promise<any>;
    privateChat(userId: string | undefined, courseId: string, body: {
        studentId: string;
    }): Promise<any>;
}
