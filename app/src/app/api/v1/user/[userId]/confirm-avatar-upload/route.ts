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

    if (!body.path || typeof body.path !== 'string') {
        throw new KnownError({ message: 'Avatar path is required', code: 400, name: 'ValidationError' });
    }

    const updatedUser = await UserService.confirmAvatarUpload(auth, userId, body.path);
    return NextResponse.json(updatedUser, { status: 200 });
});
