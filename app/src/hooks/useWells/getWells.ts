'use client';

import { AccessToken, Well, WellSchema } from '@/models';
import { FiltersType, RISK_LEVELS } from '@/views/WellsExplorer/FiltersType';

export interface WellsPage {
    wells: Well[];
    total: number;
    grandTotal: number;
    minDate: string | null;
    maxDate: string | null;
}

export default async function getWells(
    token: AccessToken | undefined,
    filters: FiltersType,
    page: number,
    pageSize = 10,
    uploaderId?: string,
): Promise<WellsPage> {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token.id}`;

    const params = new URLSearchParams();
    params.set('page',     String(page));
    params.set('pageSize', String(pageSize));
    if (uploaderId)                        params.set('uploaderId', uploaderId);

    if (filters.wellInUse)                 params.set('wellInUse',  'true');
    if (filters.flooding !== 'any')        params.set('flooding',   filters.flooding);
    if (filters.staining !== 'any')        params.set('staining',   filters.staining);
    if (filters.geolocated)                params.set('geolocated', 'true');
    if (filters.hasImages)                 params.set('hasImages',  'true');
    if (filters.complete)                  params.set('complete',   'true');
    if (filters.ownWells)                  params.set('ownWells',   'true');
    if (filters.guestWells !== 'any')      params.set('guestWells', filters.guestWells);
    if (filters.riskLevels.length < RISK_LEVELS.length) params.set('risk', filters.riskLevels.join(','));
    if (filters.aboveDepth > 0)            params.set('aboveDepth', String(filters.aboveDepth));
    if (filters.belowDepth < 500)          params.set('belowDepth', String(filters.belowDepth));
    if (filters.afterDate)                 params.set('afterDate',  filters.afterDate);
    if (filters.beforeDate)                params.set('beforeDate', filters.beforeDate);
    if (filters.region.division)           params.set('division',   filters.region.division);
    if (filters.region.district)           params.set('district',   filters.region.district);
    if (filters.region.upazila)            params.set('upazila',    filters.region.upazila);
    if (filters.region.union)              params.set('union',      filters.region.union);
    if (filters.region.mouza)              params.set('mouza',      filters.region.mouza);

    const res = await fetch(`/api/v1/wells?${params.toString()}`, { headers });
    if (!res.ok) throw new Error('Failed to fetch wells');

    const data = await res.json();

    const wells: Well[] = [];
    for (const well of data.wells ?? []) {
        const result = WellSchema.safeParse({ ...well, createdAt: new Date(well.createdAt) });
        if (result.success) wells.push(result.data);
        else console.error('Failed to parse well', result.error);
    }

    return {
        wells,
        total:      data.total      ?? 0,
        grandTotal: data.grandTotal ?? 0,
        minDate:    data.minDate    ?? null,
        maxDate:    data.maxDate    ?? null,
    };
}
