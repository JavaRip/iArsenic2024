export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { AuthService } from '@/lib/services/auth.service';
import { KnownError } from '@/lib/errors';

export const POST = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ token: string }> }) => {
    const { token } = await params;
    const resetTokenId = token;

    if (!resetTokenId) {
        throw new KnownError({ message: 'Reset token is required', code: 400, name: 'ValidationError' });
    }

    const body = await request.json();
    const newPassword = body?.newPassword;

    if (!newPassword) {
        throw new KnownError({ message: 'New password is required', code: 400, name: 'ValidationError' });
    }

    await AuthService.resetPassword(resetTokenId, newPassword);

    return NextResponse.json({ message: 'Password has been successfully reset.' }, { status: 200 });
});
