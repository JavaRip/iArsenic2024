export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { AuthService } from '@/lib/services/auth.service';
import { RefreshTokenSchema } from '@/models';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    const parsed = RefreshTokenSchema.safeParse(auth.token);

    if (parsed.success) {
        await AuthService.logout(parsed.data);
    }

    const response = NextResponse.json({ message: 'User logged out successfully' }, { status: 200 });

    response.cookies.set('__session', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'lax',
        expires: new Date(0),
        path: '/',
    });

    return response;
});
