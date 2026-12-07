'use client';

import { AccessToken, Well, WellSchema } from '@/models';

export default async function getMyWells(token: AccessToken | undefined): Promise<Well[]> {
    const headers: HeadersInit = {};
    if (token) headers.authorization = `Bearer ${token.id}`;

    const res = await fetch('/api/v1/self/wells', { headers });
    if (!res.ok) throw new Error('Failed to fetch user wells');

    const data = await res.json();
    const wells: Well[] = [];
    for (const well of data.wells ?? []) {
        const result = WellSchema.safeParse({ ...well, createdAt: new Date(well.createdAt) });
        if (result.success) wells.push(result.data);
        else console.error('Failed to parse well', result.error);
    }
    return wells;
}
