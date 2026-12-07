'use client';

import { Well, WellSchema } from '@/models';

export default async function getNearbyWells(lat: number, lng: number, radiusM = 20): Promise<Well[]> {
    const qs = new URLSearchParams({ lat: String(lat), lng: String(lng), radiusM: String(radiusM) });
    const res = await fetch(`/api/v1/wells/nearby?${qs}`);
    if (!res.ok) throw new Error('Failed to fetch nearby wells');
    const data = await res.json();
    const wells: Well[] = [];
    for (const w of data.wells ?? []) {
        const parsed = WellSchema.safeParse({ ...w, createdAt: new Date(w.createdAt) });
        if (parsed.success) wells.push(parsed.data);
    }
    return wells;
}
