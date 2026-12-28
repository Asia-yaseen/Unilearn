import type { Pool } from 'pg';
export declare class HealthController {
    private readonly pool;
    constructor(pool: Pool);
    getHealth(): Promise<{
        status: string;
        database: any;
    }>;
}
