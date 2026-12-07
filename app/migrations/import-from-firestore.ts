/**
 * Imports the latest Firestore export into the RDS PostgreSQL database.
 *
 * Run from app/ directory:
 *   npx dotenv -e .env.staging -- npx tsx migrations/import-from-firestore.ts
 *
 * The script is idempotent — re-running it will skip rows that already exist.
 */

import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

// ─── Helpers ────────────────────────────────────────────────────────────────

type FirestoreTimestamp = { _seconds: number; _nanoseconds: number } | null | undefined;

function tsToDate(ts: FirestoreTimestamp): Date | null {
    if (!ts) return null;
    return new Date(ts._seconds * 1000 + ts._nanoseconds / 1_000_000);
}

function getLatestExportDir(base: string): string {
    const dirs = fs.readdirSync(base)
        .filter(e => fs.statSync(path.join(base, e)).isDirectory())
        .sort()
        .reverse();
    if (!dirs.length) throw new Error(`No export directories found in ${base}`);
    const latest = path.join(base, dirs[0]);
    console.log(`Using export: ${latest}`);
    return latest;
}

async function getPool(): Promise<Pool> {
    const host     = process.env.DB_HOST;
    const password = process.env.DB_PASSWORD;
    if (!host || !password) throw new Error('DB_HOST and DB_PASSWORD must be set');

    return new Pool({
        host,
        port: 5432,
        database: process.env.DB_NAME || 'iarsenic',
        user: process.env.DB_USER || 'iarsenic',
        password,
        ssl: { rejectUnauthorized: false },
        max: 5,
    });
}

// ─── Table migrations ────────────────────────────────────────────────────────

async function migrateUsers(pool: Pool, dir: string) {
    const rows: any[] = JSON.parse(fs.readFileSync(path.join(dir, 'user.json'), 'utf8'));
    console.log(`  ${rows.length} users`);

    for (const u of rows) {
        await pool.query(
            `INSERT INTO "user"
                (id, email, name, password, type, email_verified, language, units, avatar_url, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
             ON CONFLICT (id) DO NOTHING`,
            [
                u.id,
                u.email.toLowerCase(),
                u.name,
                u.password ?? null,
                u.type,
                u.emailVerified ?? false,
                u.language ?? 'english',
                u.units    ?? 'meters',
                u.avatarUrl ?? null,
                tsToDate(u.createdAt),
            ]
        );
    }
}

async function migrateWells(pool: Pool, dir: string) {
    const rows: any[] = JSON.parse(fs.readFileSync(path.join(dir, 'well.json'), 'utf8'));
    console.log(`  ${rows.length} wells`);

    for (const w of rows) {
        await pool.query(
            `INSERT INTO well (
                id, user_id, created_at, complete, geolocated, has_images,
                depth, division, district, upazila, "union", mouza,
                geolocation_lat, geolocation_lng,
                mouza_geolocation_lat, mouza_geolocation_lng,
                staining, utensil_staining, well_in_use, flooding,
                model, model_output, risk_assesment, image_paths
             ) VALUES (
                $1,$2,$3,$4,$5,$6,
                $7,$8,$9,$10,$11,$12,
                $13,$14,
                $15,$16,
                $17,$18,$19,$20,
                $21,$22,$23,$24
             ) ON CONFLICT (id) DO NOTHING`,
            [
                w.id,
                w.userId,
                tsToDate(w.createdAt),
                w.complete   ?? false,
                w.geolocated ?? false,
                w.hasImages  ?? false,
                w.depth      ?? null,
                w.division   ?? null,
                w.district   ?? null,
                w.upazila    ?? null,
                w.union      ?? null,
                w.mouza      ?? null,
                Array.isArray(w.geolocation)      ? w.geolocation[0]      : null,
                Array.isArray(w.geolocation)      ? w.geolocation[1]      : null,
                Array.isArray(w.mouzaGeolocation) ? w.mouzaGeolocation[0] : null,
                Array.isArray(w.mouzaGeolocation) ? w.mouzaGeolocation[1] : null,
                w.staining        ?? null,
                w.utensilStaining ?? null,
                w.wellInUse       ?? null,
                w.flooding        ?? null,
                w.model           ?? null,
                w.modelOutput     ?? null,
                w.riskAssesment   ?? null,
                w.imagePaths ? JSON.stringify(w.imagePaths) : null,
            ]
        );
    }
}

async function migrateTokens(pool: Pool, dir: string) {
    const rows: any[] = JSON.parse(fs.readFileSync(path.join(dir, 'token.json'), 'utf8'));
    console.log(`  ${rows.length} tokens`);

    for (const t of rows) {
        await pool.query(
            `INSERT INTO token (id, user_id, created_at, expires_at, type, revoked_at)
             VALUES ($1,$2,$3,$4,$5,$6)
             ON CONFLICT (id) DO NOTHING`,
            [
                t.id,
                t.userId,
                tsToDate(t.createdAt),
                tsToDate(t.expiresAt),
                t.type,
                tsToDate(t.revokedAt),
            ]
        );
    }
}

async function migrateActionItems(pool: Pool, dir: string) {
    const rows: any[] = JSON.parse(fs.readFileSync(path.join(dir, 'action-item.json'), 'utf8'));
    console.log(`  ${rows.length} action items`);

    for (const a of rows) {
        await pool.query(
            `INSERT INTO action_item (id, user_id, created_at, resource_id, type, message)
             VALUES ($1,$2,$3,$4,$5,$6)
             ON CONFLICT (id) DO NOTHING`,
            [
                a.id,
                a.userId,
                tsToDate(a.createdAt),
                a.resourceId,
                a.type,
                a.message,
            ]
        );
    }
}

// ─── Entry point ─────────────────────────────────────────────────────────────

async function main() {
    const exportDir = process.argv[2]
        ? path.resolve(process.argv[2])
        : getLatestExportDir(path.resolve(process.cwd(), 'migrations/dbUtils/firestore-export/iarsenic-staging'));

    const pool = await getPool();

    try {
        console.log('Importing:');
        await migrateUsers(pool, exportDir);
        await migrateWells(pool, exportDir);
        await migrateTokens(pool, exportDir);
        await migrateActionItems(pool, exportDir);

        console.log('Done.');
    } finally {
        await pool.end();
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
