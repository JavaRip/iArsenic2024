export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { AuthService } from '@/lib/services/auth.service';
import { z } from 'zod';

const BaseRegisterSchema = z.object({
    units: z.enum(['feet', 'meters']).optional(),
    language: z.enum(['bengali', 'english']).optional(),
});

const UsernamePasswordRegisterBodySchema = BaseRegisterSchema.extend({
    method: z.literal('email_pass'),
    password: z.string(),
    email: z.string().email(),
    username: z.string(),
});

const GoogleOAuthRegisterBodySchema = BaseRegisterSchema.extend({
    method: z.literal('google_oauth'),
    idToken: z.string(),
});

const RegisterRequestBodySchema = z.discriminatedUnion('method', [
    UsernamePasswordRegisterBodySchema,
    GoogleOAuthRegisterBodySchema,
]);

export const POST = withErrorHandler(async (request: NextRequest) => {
    const body = RegisterRequestBodySchema.parse(await request.json());

    let user: any, accessToken: any, refreshToken: any;

    switch (body.method) {
        case 'email_pass':
            ({ user, accessToken, refreshToken } = await AuthService.register_email_password(
                body.email, body.language ?? 'bengali', body.password, body.units ?? 'feet', body.username,
            ));
            break;
        case 'google_oauth':
            ({ user, accessToken, refreshToken } = await AuthService.register_google_oauth(
                body.idToken, body.language ?? 'bengali', body.units ?? 'feet',
            ));
            break;
    }

    const response = NextResponse.json({ user, accessToken }, { status: 201 });

    response.cookies.set('__session', refreshToken.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
    });

    return response;
});
