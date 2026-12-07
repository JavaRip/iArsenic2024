export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { WellService } from '@/lib/services/well.service';

const DEFAULT_RADIUS_M = 20;

export const GET = withErrorHandler(async (request: NextRequest) => {
    const sp = request.nextUrl.searchParams;
    const lat = Number(sp.get('lat'));
    const lng = Number(sp.get('lng'));
    const radiusM = sp.has('radiusM') ? Number(sp.get('radiusM')) : DEFAULT_RADIUS_M;

    if (isNaN(lat) || isNaN(lng)) {
        return NextResponse.json({ error: 'lat and lng are required' }, { status: 400 });
    }

    const wells = await WellService.getNearbyWells(lat, lng, radiusM);
    return NextResponse.json({ wells }, { status: 200 });
});
