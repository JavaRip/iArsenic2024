import { WhereFilterOp } from '../types';

const COLUMN_MAP: Record<string, string> = {
    userId: 'user_id',
    createdAt: 'created_at',
    expiresAt: 'expires_at',
    revokedAt: 'revoked_at',
    resourceId: 'resource_id',
    emailVerified: 'email_verified',
    avatarUrl: 'avatar_url',
    hasImages: 'has_images',
    wellInUse: 'well_in_use',
    modelOutput: 'model_output',
    riskAssesment: 'risk_assesment',
    utensilStaining: 'utensil_staining',
    imagePaths: 'image_paths',
    union: '"union"',
};

// pg returns null for SQL NULLs; Zod .optional() only accepts undefined
export function nullsToUndefined(row: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(
        Object.entries(row).map(([k, v]) => [k, v === null ? undefined : v])
    );
}

export function toSqlColumn(field: string): string {
    return COLUMN_MAP[field] ?? field;
}

export function toSqlOperator(op: WhereFilterOp): string {
    switch (op) {
        case '==': return '=';
        case '!=': return '!=';
        case '<':  return '<';
        case '<=': return '<=';
        case '>':  return '>';
        case '>=': return '>=';
        case 'in': return '= ANY';
        case 'not-in': return '!= ALL';
        // array-contains / array-contains-any require JSONB operators — handled per-repo
        default: throw new Error(`Unsupported query operator: ${op}`);
    }
}
