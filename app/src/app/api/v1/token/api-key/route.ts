export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth, UnauthorizedError } from '@/lib/auth';
import { TokenService } from '@/lib/services/token.service';
import { UserSchema } from '@/models';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    if (!auth.token) throw new UnauthorizedError();
    const user = UserSchema.parse(auth.user);
    const newApiKey = await TokenService.createApiKey({ user, token: auth.token });
    return NextResponse.json(newApiKey, { status: 201 });
});
