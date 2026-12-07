import { Pool } from 'pg';

declare global {
    // eslint-disable-next-line no-var
    var _pgPool: Pool | undefined;
}

async function getDb(): Promise<Pool> {
    if (!global._pgPool) {
        global._pgPool = new Pool({
            host: process.env.DB_HOST!,
            port: 5432,
            database: process.env.DB_NAME || 'iarsenic',
            user: process.env.DB_USER || 'iarsenic',
            password: process.env.DB_PASSWORD!,
            ssl: { rejectUnauthorized: false },
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 5000,
        });
    }
    return global._pgPool;
}

export default getDb;
