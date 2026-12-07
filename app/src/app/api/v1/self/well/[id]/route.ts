export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { WellSchema } from '@/models';
import { KnownError } from '@/lib/errors';

export const GET = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const auth = await getAuth(request);
    const well = await WellService.getWellById(auth, id);
    return NextResponse.json(well, { status: 200 });
});

export const PATCH = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const auth = await getAuth(request);
    const body = await request.json();
    const parsed = WellSchema.partial().safeParse(body);

    if (!parsed.success) {
        throw new KnownError({ message: parsed.error.message, code: 400, name: 'ValidationError' });
    }

    const wellData = { ...parsed.data };
    delete (wellData as any).id;
    delete (wellData as any).createdAt;
    delete (wellData as any).userId;

    const updatedWell = await WellService.updateWell(auth, id, wellData);
    return NextResponse.json(updatedWell, { status: 200 });
});

export const DELETE = withErrorHandler(async () => {
    return NextResponse.json({ error: 'Not Implemented' }, { status: 501 });
});
