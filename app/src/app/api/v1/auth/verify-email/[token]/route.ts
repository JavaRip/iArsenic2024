export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { AuthService } from '@/lib/services/auth.service';

export const GET = withErrorHandler(async (_request: NextRequest, { params }: { params: Promise<{ token: string }> }) => {
    const { token } = await params;
    await AuthService.verifyEmail(token);
    return NextResponse.json({ message: 'Email verified successfully' }, { status: 200 });
});
