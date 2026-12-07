export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { UserService } from '@/lib/services/user.service';
import { KnownError } from '@/lib/errors';

export const POST = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ userId: string }> }) => {
    const { userId } = await params;
    const auth = await getAuth(request);
    const body = await request.json();

    if (!body.contentType || !body.contentType.startsWith('image/')) {
        throw new KnownError({ message: 'Invalid or missing content type', code: 400, name: 'ValidationError' });
    }

    const { signedUrl, path } = await UserService.getAvatarUploadUrl(auth, userId, body.contentType);
    return NextResponse.json({ url: signedUrl, path }, { status: 200 });
});
