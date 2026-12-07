export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { WellSchema } from '@/models';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    let body: any = {};

    try { body = await request.json(); } catch { /* empty body */ }

    const parsed = WellSchema.partial().safeParse(body);
    const well = await WellService.createWell(auth, parsed.success ? parsed.data : {});

    return NextResponse.json(well, { status: 201 });
});
