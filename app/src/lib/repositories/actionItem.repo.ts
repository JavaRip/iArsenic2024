import { ActionItem, ActionItemSchema } from '@/models';
import getDb from '../db';
import { QueryTuple } from '../types';
import { nullsToUndefined, toSqlColumn, toSqlOperator } from './query.helpers';

const SELECT = `
    SELECT
        id,
        user_id     AS "userId",
        created_at  AS "createdAt",
        resource_id AS "resourceId",
        type,
        message
    FROM action_item
`;

export interface ActionItemPageFilters {
    userId?: string;
    includeDataEvents: boolean;
    search: string;
    page: number;
    pageSize: number;
}

export interface ActionItemPage {
    actionItems: ActionItem[];
    total: number;
}

function rowToActionItem(row: Record<string, unknown>): ActionItem {
    return ActionItemSchema.parse(nullsToUndefined(row));
}

export const ActionItemRepo = {
    async findById(id: string): Promise<ActionItem | null> {
        const db = await getDb();
        const { rows } = await db.query(`${SELECT} WHERE id = $1 LIMIT 1`, [id]);
        if (rows.length === 0) return null;
        return rowToActionItem(rows[0]);
    },

    async create(actionItem: ActionItem): Promise<ActionItem> {
        const db = await getDb();
        const { rows } = await db.query(
            `INSERT INTO action_item (id, user_id, created_at, resource_id, type, message)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING
                id,
                user_id     AS "userId",
                created_at  AS "createdAt",
                resource_id AS "resourceId",
                type,
                message`,
            [
                actionItem.id,
                actionItem.userId,
                actionItem.createdAt,
                actionItem.resourceId,
                actionItem.type,
                actionItem.message,
            ]
        );
        return rowToActionItem(rows[0]);
    },

    async getByQuery(queries: QueryTuple[]): Promise<ActionItem[]> {
        const db = await getDb();
        const conditions: string[] = [];
        const values: unknown[] = [];

        for (const [field, op, value] of queries) {
            const col = toSqlColumn(field);
            const sqlOp = toSqlOperator(op);
            values.push(value);
            conditions.push(`${col} ${sqlOp} $${values.length}`);
        }

        const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const { rows } = await db.query(`${SELECT} ${where}`, values);
        return rows.map(rowToActionItem);
    },

    async findPage(filters: ActionItemPageFilters): Promise<ActionItemPage> {
        const db = await getDb();
        const conditions: string[] = [];
        const values: unknown[] = [];

        const p = (val: unknown) => { values.push(val); return `$${values.length}`; };

        // No userId means every user's action items
        if (filters.userId) conditions.push(`user_id = ${p(filters.userId)}`);

        if (!filters.includeDataEvents) conditions.push(`type != 'data-event'`);

        if (filters.search) {
            // Escape LIKE wildcards so the search is a literal substring match
            conditions.push(`message ILIKE ${p(`%${filters.search.replace(/[\\%_]/g, '\\$&')}%`)}`);
        }

        const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const filterValues = [...values];
        const limitP = p(filters.pageSize);
        const offsetP = p((filters.page - 1) * filters.pageSize);

        const [rowsResult, countResult] = await Promise.all([
            db.query(`${SELECT} ${where} ORDER BY created_at DESC LIMIT ${limitP} OFFSET ${offsetP}`, values),
            db.query(`SELECT COUNT(*) AS count FROM action_item ${where}`, filterValues),
        ]);
        return {
            actionItems: rowsResult.rows.map(rowToActionItem),
            total: parseInt(countResult.rows[0].count),
        };
    },
};
