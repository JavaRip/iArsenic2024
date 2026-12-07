export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { AuthService } from '@/lib/services/auth.service';
import { LoginRequestSchema } from '@/models';
import { KnownError } from '@/lib/errors';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const body = await request.json();
    const loginResult = LoginRequestSchema.safeParse(body);

    if (!loginResult.success) {
        throw new KnownError({ message: loginResult.error.message, code: 400, name: 'ValidationError' });
    }

    const { user, accessToken, refreshToken } = await AuthService.login(
        loginResult.data.email,
        loginResult.data.password,
    );

    const response = NextResponse.json({ user, accessToken }, { status: 200 });

    response.cookies.set('__session', refreshToken.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
    });

    return response;
});
