export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { AbstractTokenSchema, UserSchema } from '@/models';
import { KnownError } from '@/lib/errors';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);

    if (auth.user.type === 'guest') {
        throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
    }

    const token = AbstractTokenSchema.parse(auth.token);
    if (token.type !== 'api-key' && token.type !== 'access') {
        throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
    }

    const user = UserSchema.parse(auth.user);
    const body = await request.json();
    const { guestWellIds } = body;

    if (!guestWellIds || !Array.isArray(guestWellIds)) {
        throw new KnownError({ message: 'guestWellIds must be an array of well IDs', code: 400, name: 'ValidationError' });
    }

    const claimed = await WellService.claimGuestWells(user.id, guestWellIds);
    return NextResponse.json(claimed, { status: 200 });
});
