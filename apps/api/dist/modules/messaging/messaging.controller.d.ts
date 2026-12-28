import type { Pool } from 'pg';
import { AuthenticatedRequest } from '../../auth/auth.guard';
export declare class MessagingController {
    private readonly db;
    constructor(db: Pool);
    studentPrivateChat(courseId: string, request: AuthenticatedRequest): Promise<any>;
    list(request: AuthenticatedRequest): Promise<any[]>;
    create(request: AuthenticatedRequest, b: {
        courseId?: string;
        kind?: string;
        participantIds?: string[];
    }): Promise<any>;
    messages(id: string, request: AuthenticatedRequest): Promise<any[]>;
    send(id: string, request: AuthenticatedRequest, b: {
        body: string;
    }): Promise<any>;
}
export declare class AnnouncementsController {
    private readonly db;
    constructor(db: Pool);
    announcements(courseId: string, request: AuthenticatedRequest): Promise<any[]>;
    create(courseId: string, request: AuthenticatedRequest, b: {
        body: string;
        participantIds?: string[];
    }): Promise<{
        conversation: any;
        message: any;
    }>;
}
export declare class AnnouncementsAdminController {
    private readonly db;
    constructor(db: Pool);
    list(): Promise<any[]>;
    create(request: AuthenticatedRequest, body: {
        title?: string;
        content?: string;
    }): Promise<any>;
    delete(id: string, request: AuthenticatedRequest): Promise<{
        deleted: boolean;
        id: any;
    }>;
}
export declare class AuditController {
    private readonly db;
    constructor(db: Pool);
    list(): Promise<any[]>;
}
