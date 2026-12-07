import { Repository } from './repo.interface';
import { AbstractTokenSchema, AbstractToken } from '@/models';
import getDb from '../db';
import { nullsToUndefined } from './query.helpers';

const SELECT = `
    SELECT
        id,
        user_id    AS "userId",
        created_at AS "createdAt",
        expires_at AS "expiresAt",
        type,
        revoked_at AS "revokedAt"
    FROM token
`;

function rowToToken(row: Record<string, unknown>): AbstractToken {
    return AbstractTokenSchema.parse(nullsToUndefined(row));
}

export const TokenRepo: Repository<AbstractToken> = {
    async findById(id: string): Promise<AbstractToken | null> {
        const db = await getDb();
        const { rows } = await db.query(`${SELECT} WHERE id = $1 LIMIT 1`, [id]);
        if (rows.length === 0) return null;
        return rowToToken(rows[0]);
    },

    async create(token: AbstractToken): Promise<AbstractToken> {
        const db = await getDb();
        const { rows } = await db.query(
            `INSERT INTO token (id, user_id, created_at, expires_at, type, revoked_at)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING
                id,
                user_id    AS "userId",
                created_at AS "createdAt",
                expires_at AS "expiresAt",
                type,
                revoked_at AS "revokedAt"`,
            [
                token.id,
                token.userId,
                token.createdAt,
                token.expiresAt,
                token.type,
                token.revokedAt ?? null,
            ]
        );
        return rowToToken(rows[0]);
    },

    async update(token: AbstractToken): Promise<void> {
        const db = await getDb();
        const result = await db.query(
            `UPDATE token SET
                user_id    = $2,
                created_at = $3,
                expires_at = $4,
                type       = $5,
                revoked_at = $6
             WHERE id = $1`,
            [
                token.id,
                token.userId,
                token.createdAt,
                token.expiresAt,
                token.type,
                token.revokedAt ?? null,
            ]
        );
        if (result.rowCount === 0) throw new Error(`Token with id ${token.id} not found`);
    },
};
