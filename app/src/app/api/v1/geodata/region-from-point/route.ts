export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { GeodataService } from '@/lib/services/geodata.service';
import { KnownError } from '@/lib/errors';
import { z } from 'zod';

const querySchema = z.object({
    lat: z.string().transform(parseFloat).refine(v => !isNaN(v), { message: 'Invalid latitude' }),
    lon: z.string().transform(parseFloat).refine(v => !isNaN(v), { message: 'Invalid longitude' }),
});

export const GET = withErrorHandler(async (request: NextRequest) => {
    const { searchParams } = new URL(request.url);
    const { lat, lon } = querySchema.parse({
        lat: searchParams.get('lat'),
        lon: searchParams.get('lon'),
    });

    const region = await GeodataService.findRegionByLatLon(lat, lon);

    if (!region) {
        throw new KnownError({ code: 404, name: 'RegionNotFound', message: `Point lat=${lat}, lon=${lon} not within known region` });
    }

    return NextResponse.json(region, { status: 200 });
});
