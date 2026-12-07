import { UserSummary, UserSummarySchema, UserSummarySort } from '@/models';
import getDb from '../db';
import { nullsToUndefined } from './query.helpers';

export interface UserSummaryFilters {
    search?: string;
    type?: 'admin' | 'user';
    verified?: boolean;
    sort: UserSummarySort;
    order: 'asc' | 'desc';
    page: number;
    pageSize: number;
}

export interface UserSummaryPage {
    userSummaries: UserSummary[];
    total: number;
    grandTotal: number;
}

// Whitelisted so sort input never reaches the SQL directly
const SORT_COLUMNS: Record<UserSummarySort, string> = {
    joined:      'u.created_at',
    wells:       '"wellCount"',
    actionItems: '"actionItemCount"',
};

const SELECT = `
    SELECT
        u.id,
        u.email,
        u.name,
        u.type,
        u.email_verified   AS "emailVerified",
        u.language,
        u.units,
        u.avatar_url       AS "avatarUrl",
        u.created_at       AS "createdAt",
        COALESCE(w.count, 0)::int AS "wellCount",
        COALESCE(a.count, 0)::int AS "actionItemCount"
    FROM "user" u
    LEFT JOIN (
        SELECT user_id, COUNT(*) AS count FROM well GROUP BY user_id
    ) w ON w.user_id = u.id
    LEFT JOIN (
        SELECT user_id, COUNT(*) AS count FROM action_item
        WHERE type != 'data-event' GROUP BY user_id
    ) a ON a.user_id = u.id
`;

export const UserSummaryRepo = {
    async findPage(filters: UserSummaryFilters): Promise<UserSummaryPage> {
        const db = await getDb();
        const conditions: string[] = [];
        const values: unknown[] = [];

        const p = (val: unknown) => { values.push(val); return `$${values.length}`; };

        if (filters.search) {
            // Escape LIKE wildcards so the search is a literal substring match
            const pattern = p(`%${filters.search.replace(/[\\%_]/g, '\\$&')}%`);
            conditions.push(`(u.name ILIKE ${pattern} OR u.email ILIKE ${pattern})`);
        }
        if (filters.type)                   conditions.push(`u.type = ${p(filters.type)}`);
        if (filters.verified !== undefined) conditions.push(`u.email_verified = ${p(filters.verified)}`);

        const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const filterValues = [...values];

        const order = filters.order === 'asc' ? 'ASC' : 'DESC';
        const limitP  = p(filters.pageSize);
        const offsetP = p((filters.page - 1) * filters.pageSize);

        const [rowsResult, countResult, grandResult] = await Promise.all([
            // u.id breaks ties so pages stay stable
            db.query(
                `${SELECT} ${where} ORDER BY ${SORT_COLUMNS[filters.sort]} ${order}, u.id LIMIT ${limitP} OFFSET ${offsetP}`,
                values,
            ),
            db.query(`SELECT COUNT(*) AS count FROM "user" u ${where}`, filterValues),
            db.query(`SELECT COUNT(*) AS count FROM "user"`),
        ]);

        return {
            userSummaries: rowsResult.rows.map(row => UserSummarySchema.parse(nullsToUndefined(row))),
            total: parseInt(countResult.rows[0].count),
            grandTotal: parseInt(grandResult.rows[0].count),
        };
    },
};
