import { StreamableFile } from '@nestjs/common';
import type { Pool } from 'pg';
import { AuthenticatedRequest } from '../../auth/auth.guard';
export declare class ResourcesController {
    private readonly db;
    constructor(db: Pool);
    private requireResourceAccess;
    search(q: Record<string, string>, request: AuthenticatedRequest): Promise<any[]>;
    create(b: {
        ownerId: string;
        departmentId: string;
        courseId?: string;
        title: string;
        resourceType: string;
        storageKey: string;
        classification?: string;
    }): Promise<any>;
    find(id: string, request: AuthenticatedRequest): Promise<any>;
    update(id: string, b: {
        title?: string;
        classification?: string;
    }): Promise<any>;
    publish(id: string): Promise<any>;
    revoke(id: string): Promise<any>;
    download(id: string, request: AuthenticatedRequest): Promise<StreamableFile>;
}
