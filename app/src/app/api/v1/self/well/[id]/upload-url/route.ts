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

    if (!body.contentType || !body.contentType.startsWith('image/')) {
        throw new KnownError({ message: 'Invalid or missing content type', code: 400, name: 'ValidationError' });
    }

    const { signedUrl, path } = await WellService.getImageUploadUrl(auth, id, body.contentType);
    return NextResponse.json({ url: signedUrl, path }, { status: 200 });
});
