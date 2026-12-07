import { Repository } from './repo.interface';
import { Well, WellSchema } from '@/models';
import getDb from '../db';
import { QueryTuple } from '../types';
import { nullsToUndefined, toSqlColumn, toSqlOperator } from './query.helpers';

export interface WellFilters {
    userId?: string;
    // Restricts every result, including totals, to one uploader's wells
    uploaderId?: string;
    wellInUse?: boolean;
    flooding?: 'yes' | 'no';
    staining?: 'black' | 'red';
    geolocated?: boolean;
    hasImages?: boolean;
    complete?: boolean;
    aboveDepth?: number;
    belowDepth?: number;
    afterDate?: string;
    beforeDate?: string;
    ownWells?: boolean;
    guestWells?: 'only' | 'exclude';
    riskLevels?: string[];
    division?: string;
    district?: string;
    upazila?: string;
    union?: string;
    mouza?: string;
    page: number;
    pageSize: number;
}

export interface WellFilterResult {
    wells: Well[];
    total: number;
    grandTotal: number;
    minDate: string | null;
    maxDate: string | null;
}

export interface IWellRepo extends Repository<Well> {
    update: (well: Well) => Promise<void>;
    getByQuery: (queries: QueryTuple[]) => Promise<Well[]>;
    findAll: () => Promise<Well[]>;
    findByFilters: (filters: WellFilters) => Promise<WellFilterResult>;
    findNearby: (lat: number, lng: number, radiusM: number) => Promise<Well[]>;
}

const RISK_LEVEL_VALUES: Record<string, number> = {
    rare:   0.5,
    low:    1.5,
    medium: 2.5,
    high:   3.5,
    severe: 4.5,
};

const SELECT = `
    SELECT
        id,
        user_id                AS "userId",
        created_at             AS "createdAt",
        complete,
        geolocated,
        has_images             AS "hasImages",
        depth,
        division,
        district,
        upazila,
        "union",
        mouza,
        geolocation_lat,
        geolocation_lng,
        mouza_geolocation_lat,
        mouza_geolocation_lng,
        staining,
        utensil_staining       AS "utensilStaining",
        well_in_use            AS "wellInUse",
        flooding,
        model,
        model_output           AS "modelOutput",
        risk_assesment         AS "riskAssesment",
        image_paths            AS "imagePaths"
    FROM well
`;

function rowToWell(row: Record<string, unknown>): Well {
    const geolocation =
        row.geolocation_lat != null && row.geolocation_lng != null
            ? [Number(row.geolocation_lat), Number(row.geolocation_lng)] as [number, number]
            : undefined;

    const mouzaGeolocation =
        row.mouza_geolocation_lat != null && row.mouza_geolocation_lng != null
            ? [Number(row.mouza_geolocation_lat), Number(row.mouza_geolocation_lng)] as [number, number]
            : undefined;

    return WellSchema.parse({
        ...nullsToUndefined(row),
        geolocation,
        mouzaGeolocation,
        imagePaths: (() => {
            if (Array.isArray(row.imagePaths)) return row.imagePaths;
            if (typeof row.imagePaths === 'string') {
                try { return JSON.parse(row.imagePaths); } catch { return undefined; }
            }
            return undefined;
        })(),
    });
}

export const WellRepo: IWellRepo = {
    async findById(id: string): Promise<Well | null> {
        const db = await getDb();
        const { rows } = await db.query(`${SELECT} WHERE id = $1 LIMIT 1`, [id]);
        if (rows.length === 0) return null;
        return rowToWell(rows[0]);
    },

    async findAll(): Promise<Well[]> {
        const db = await getDb();
        const { rows } = await db.query(SELECT);
        return rows.map(rowToWell);
    },

    async create(well: Well): Promise<Well> {
        const db = await getDb();
        await db.query(
            `INSERT INTO well (
                id, user_id, created_at, complete, geolocated, has_images,
                depth, division, district, upazila, "union", mouza,
                geolocation_lat, geolocation_lng,
                mouza_geolocation_lat, mouza_geolocation_lng,
                staining, utensil_staining, well_in_use, flooding,
                model, model_output, risk_assesment, image_paths
            ) VALUES (
                $1, $2, $3, $4, $5, $6,
                $7, $8, $9, $10, $11, $12,
                $13, $14,
                $15, $16,
                $17, $18, $19, $20,
                $21, $22, $23, $24
            )`,
            [
                well.id, well.userId, well.createdAt, well.complete, well.geolocated, well.hasImages,
                well.depth ?? null, well.division ?? null, well.district ?? null,
                well.upazila ?? null, well.union ?? null, well.mouza ?? null,
                well.geolocation?.[0] ?? null, well.geolocation?.[1] ?? null,
                well.mouzaGeolocation?.[0] ?? null, well.mouzaGeolocation?.[1] ?? null,
                well.staining ?? null, well.utensilStaining ?? null,
                well.wellInUse ?? null, well.flooding ?? null,
                well.model ?? null, well.modelOutput ?? null,
                well.riskAssesment ?? null,
                well.imagePaths ? JSON.stringify(well.imagePaths) : null,
            ]
        );
        const { rows } = await db.query(`${SELECT} WHERE id = $1 LIMIT 1`, [well.id]);
        if (rows.length === 0) throw new Error('Failed to create well');
        return rowToWell(rows[0]);
    },

    async update(well: Well): Promise<void> {
        const db = await getDb();

        // When staining is not 'not sure', clear utensilStaining (mirrors previous FieldValue.delete() behaviour)
        const utensilStaining = well.staining !== 'not sure' ? null : (well.utensilStaining ?? null);

        const result = await db.query(
            `UPDATE well SET
                user_id               = $2,
                created_at            = $3,
                complete              = $4,
                geolocated            = $5,
                has_images            = $6,
                depth                 = $7,
                division              = $8,
                district              = $9,
                upazila               = $10,
                "union"               = $11,
                mouza                 = $12,
                geolocation_lat       = $13,
                geolocation_lng       = $14,
                mouza_geolocation_lat = $15,
                mouza_geolocation_lng = $16,
                staining              = $17,
                utensil_staining      = $18,
                well_in_use           = $19,
                flooding              = $20,
                model                 = $21,
                model_output          = $22,
                risk_assesment        = $23,
                image_paths           = $24
             WHERE id = $1`,
            [
                well.id, well.userId, well.createdAt, well.complete, well.geolocated, well.hasImages,
                well.depth ?? null, well.division ?? null, well.district ?? null,
                well.upazila ?? null, well.union ?? null, well.mouza ?? null,
                well.geolocation?.[0] ?? null, well.geolocation?.[1] ?? null,
                well.mouzaGeolocation?.[0] ?? null, well.mouzaGeolocation?.[1] ?? null,
                well.staining ?? null, utensilStaining,
                well.wellInUse ?? null, well.flooding ?? null,
                well.model ?? null, well.modelOutput ?? null,
                well.riskAssesment ?? null,
                well.imagePaths ? JSON.stringify(well.imagePaths) : null,
            ]
        );
        if (result.rowCount === 0) throw new Error(`Well with id ${well.id} not found`);
    },

    async del(id: string): Promise<void> {
        const db = await getDb();
        await db.query(`DELETE FROM well WHERE id = $1`, [id]);
    },

    async getByQuery(queries: QueryTuple[]): Promise<Well[]> {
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
        return rows.map(rowToWell);
    },

    async findNearby(lat: number, lng: number, radiusM: number): Promise<Well[]> {
        const db = await getDb();
        const result = await db.query(`
            ${SELECT}
            WHERE has_images = true
              AND geolocation_lat IS NOT NULL
              AND geolocation_lng IS NOT NULL
              AND (
                6371000 * 2 * ASIN(SQRT(
                  POWER(SIN((RADIANS($1::float8) - RADIANS(geolocation_lat::float8)) / 2), 2) +
                  COS(RADIANS($1::float8)) * COS(RADIANS(geolocation_lat::float8)) *
                  POWER(SIN((RADIANS($2::float8) - RADIANS(geolocation_lng::float8)) / 2), 2)
                ))
              ) <= $3::float8
            ORDER BY created_at DESC
            LIMIT 100
        `, [lat, lng, radiusM]);
        return result.rows.map(rowToWell);
    },

    async findByFilters(filters: WellFilters): Promise<WellFilterResult> {
        const db = await getDb();
        const conditions: string[] = [];
        const values: unknown[] = [];

        const p = (val: unknown) => { values.push(val); return `$${values.length}`; };

        if (filters.wellInUse)           conditions.push(`well_in_use = ${p(true)}`);
        if (filters.flooding === 'yes')  conditions.push(`flooding = ${p(true)}`);
        if (filters.flooding === 'no')   conditions.push(`flooding = ${p(false)}`);
        if (filters.geolocated)          conditions.push(`geolocated = ${p(true)}`);
        if (filters.hasImages)           conditions.push(`has_images = ${p(true)}`);
        if (filters.complete)            conditions.push(`model_output IS NOT NULL`);

        if (filters.staining === 'black') {
            conditions.push(`(staining = ${p('black')} OR (staining = ${p('not sure')} AND utensil_staining = ${p('black')}))`);
        }
        if (filters.staining === 'red') {
            conditions.push(`(staining = ${p('red')} OR (staining = ${p('not sure')} AND utensil_staining = ${p('red')}))`);
        }

        if (filters.aboveDepth !== undefined && filters.aboveDepth > 0)
            conditions.push(`depth >= ${p(filters.aboveDepth)}`);
        if (filters.belowDepth !== undefined && filters.belowDepth < 500)
            conditions.push(`depth <= ${p(filters.belowDepth)}`);

        if (filters.afterDate)
            conditions.push(`created_at >= ${p(new Date(filters.afterDate + 'T00:00:00Z'))}`);
        if (filters.beforeDate)
            conditions.push(`created_at <= ${p(new Date(filters.beforeDate + 'T23:59:59.999Z'))}`);

        if (filters.uploaderId)
            conditions.push(`user_id = ${p(filters.uploaderId)}`);

        if (filters.ownWells && filters.userId)
            conditions.push(`user_id = ${p(filters.userId)}`);
        if (filters.guestWells === 'only')    conditions.push(`user_id = ${p('guest')}`);
        if (filters.guestWells === 'exclude') conditions.push(`user_id != ${p('guest')}`);

        if (filters.riskLevels) {
            const riskValues = filters.riskLevels
                .map(l => RISK_LEVEL_VALUES[l])
                .filter((v): v is number => v !== undefined);
            conditions.push(`risk_assesment = ANY(${p(riskValues)}::float8[])`);
        }

        if (filters.division) conditions.push(`division = ${p(filters.division)}`);
        if (filters.district) conditions.push(`district = ${p(filters.district)}`);
        if (filters.upazila)  conditions.push(`upazila = ${p(filters.upazila)}`);
        if (filters.union)    conditions.push(`"union" = ${p(filters.union)}`);
        if (filters.mouza)    conditions.push(`mouza = ${p(filters.mouza)}`);

        const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const countValues = [...values];

        const limitP  = p(filters.pageSize);
        const offsetP = p((filters.page - 1) * filters.pageSize);

        const [countResult, rowsResult, dateResult] = await Promise.all([
            db.query(`SELECT COUNT(*) AS count FROM well ${where}`, countValues),
            db.query(`${SELECT} ${where} ORDER BY created_at DESC LIMIT ${limitP} OFFSET ${offsetP}`, values),
            db.query(
                `SELECT COUNT(*) AS grand_total, MIN(created_at) AS min_date, MAX(created_at) AS max_date FROM well
                 ${filters.uploaderId ? 'WHERE user_id = $1' : ''}`,
                filters.uploaderId ? [filters.uploaderId] : [],
            ),
        ]);

        const toDateStr = (d: unknown) =>
            d ? new Date(d as string).toISOString().split('T')[0] : null;

        return {
            wells:      rowsResult.rows.map(rowToWell),
            total:      parseInt(countResult.rows[0].count),
            grandTotal: parseInt(dateResult.rows[0]?.grand_total ?? '0'),
            minDate:    toDateStr(dateResult.rows[0]?.min_date),
            maxDate:    toDateStr(dateResult.rows[0]?.max_date),
        };
    },
};
