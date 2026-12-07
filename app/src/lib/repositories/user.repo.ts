import { Repository } from './repo.interface';
import { User, UserSchema } from '@/models';
import getDb from '../db';
import { nullsToUndefined } from './query.helpers';

const SELECT = `
    SELECT
        id,
        email,
        name,
        password,
        type,
        email_verified   AS "emailVerified",
        language,
        units,
        avatar_url       AS "avatarUrl",
        created_at       AS "createdAt"
    FROM "user"
`;

function rowToUser(row: Record<string, unknown>): User {
    return UserSchema.parse(nullsToUndefined(row));
}

export interface IUserRepo extends Repository<User> {
    findByEmail: (email: string) => Promise<User | null>;
    update: (user: User) => Promise<void>;
}

export const UserRepo: IUserRepo = {
    async findById(id: string): Promise<User | null> {
        const db = await getDb();
        const { rows } = await db.query(`${SELECT} WHERE id = $1 LIMIT 1`, [id]);
        if (rows.length === 0) return null;
        return rowToUser(rows[0]);
    },

    async findByEmail(email: string): Promise<User | null> {
        const db = await getDb();
        const { rows } = await db.query(`${SELECT} WHERE email = $1 LIMIT 1`, [email.toLowerCase()]);
        if (rows.length === 0) return null;
        return rowToUser(rows[0]);
    },

    async findAll(): Promise<User[]> {
        const db = await getDb();
        const { rows } = await db.query(SELECT);
        return rows.map(rowToUser);
    },

    async create(user: User): Promise<User> {
        const db = await getDb();
        const { rows } = await db.query(
            `INSERT INTO "user"
                (id, email, name, password, type, email_verified, language, units, avatar_url, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING
                id, email, name, password, type,
                email_verified AS "emailVerified",
                language, units,
                avatar_url AS "avatarUrl",
                created_at AS "createdAt"`,
            [
                user.id,
                user.email.toLowerCase(),
                user.name,
                user.password ?? null,
                user.type,
                user.emailVerified,
                user.language,
                user.units,
                user.avatarUrl ?? null,
                user.createdAt,
            ]
        );
        return rowToUser(rows[0]);
    },

    async update(user: User): Promise<void> {
        const db = await getDb();
        const result = await db.query(
            `UPDATE "user" SET
                email         = $2,
                name          = $3,
                password      = $4,
                type          = $5,
                email_verified = $6,
                language      = $7,
                units         = $8,
                avatar_url    = $9
             WHERE id = $1`,
            [
                user.id,
                user.email.toLowerCase(),
                user.name,
                user.password ?? null,
                user.type,
                user.emailVerified,
                user.language,
                user.units,
                user.avatarUrl ?? null,
            ]
        );
        if (result.rowCount === 0) throw new Error(`User with id ${user.id} not found`);
    },

    async del(id: string): Promise<void> {
        const db = await getDb();
        await db.query(`DELETE FROM "user" WHERE id = $1`, [id]);
    },
};
