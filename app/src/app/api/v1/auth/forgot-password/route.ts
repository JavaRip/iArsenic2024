export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { AuthService } from '@/lib/services/auth.service';
import { KnownError } from '@/lib/errors';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const body = await request.json();
    const email = body?.email;

    if (!email) {
        throw new KnownError({ message: 'Email is required', code: 400, name: 'ValidationError' });
    }

    await AuthService.forgotPassword(email);

    return NextResponse.json({ message: 'Password reset email sent if account with email exists' }, { status: 200 });
});
