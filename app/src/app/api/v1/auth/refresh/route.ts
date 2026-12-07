export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { AuthService } from '@/lib/services/auth.service';
import { RefreshTokenSchema } from '@/models';
import { KnownError } from '@/lib/errors';

export const GET = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);

    if (!auth.token) {
        throw new KnownError({ message: 'No refresh token provided', name: 'NoRefreshToken', code: 403 });
    }

    const refreshToken = RefreshTokenSchema.parse(auth.token);
    const newAccessToken = await AuthService.refresh(refreshToken);

    return NextResponse.json(newAccessToken, { status: 200 });
});
