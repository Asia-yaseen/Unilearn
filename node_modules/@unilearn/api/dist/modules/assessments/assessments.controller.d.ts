import { StreamableFile } from '@nestjs/common';
import type { Pool } from 'pg';
import type { AuthenticatedRequest } from '../../auth/auth.guard';
export declare class AssessmentsController {
    private readonly db;
    private readonly logger;
    constructor(db: Pool);
    studentAssignments(request: AuthenticatedRequest): Promise<any[]>;
    studentSubmit(request: AuthenticatedRequest, id: string, body: {
        storageKey?: string;
    }): Promise<any>;
    uploadAssignmentSubmission(request: AuthenticatedRequest, assignmentId: string, file: Express.Multer.File | undefined): Promise<any>;
    downloadAssignmentSubmission(request: AuthenticatedRequest, submissionId: string): Promise<StreamableFile>;
    studentQuizzes(request: AuthenticatedRequest): Promise<any[]>;
    studentQuizAttempt(request: AuthenticatedRequest, quizId: string): Promise<{
        attempt: any;
        questions: any[];
    }>;
    studentSubmitQuiz(request: AuthenticatedRequest, attemptId: string, body: {
        answers?: Record<string, string>;
    }): Promise<any>;
    assignments(courseId: string): Promise<any[]>;
    createAssignment(courseId: string, b: {
        creatorId: string;
        title: string;
        instructions?: string;
        deadlineAt: string;
        maximumScore: number;
    }): Promise<any>;
    publishAssignment(id: string): Promise<any>;
    submit(request: AuthenticatedRequest, id: string, body: {
        storageKey?: string;
    }): Promise<any>;
    submissions(id: string): Promise<any[]>;
    grade(id: string, b: {
        score: number;
        feedback?: string;
    }): Promise<any>;
    quizzes(courseId: string): Promise<any[]>;
    publishQuiz(id: string): Promise<any>;
    questions(quizId: string): Promise<any[]>;
    createQuiz(courseId: string, b: {
        creatorId: string;
        title: string;
        settings?: object;
        startsAt: string;
        endsAt: string;
        maximumScore: number;
    }): Promise<any>;
    attempt(quizId: string, b: {
        studentId: string;
    }): Promise<any>;
    submitQuiz(attemptId: string, b: {
        answers?: object;
        score?: number;
    }): Promise<any>;
}
