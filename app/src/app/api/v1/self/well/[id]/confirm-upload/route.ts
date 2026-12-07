export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { KnownError } from '@/lib/errors';

export const POST = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const auth = await getAuth(request);
    const body = await request.json();

    if (!body.path || typeof body.path !== 'string') {
        throw new KnownError({ message: 'Image path is required', code: 400, name: 'ValidationError' });
    }

    const updatedWell = await WellService.confirmImageUpload(auth, id, body.path);
    return NextResponse.json(updatedWell, { status: 200 });
});
