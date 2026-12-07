export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { AbstractTokenSchema, UserSchema } from '@/models';
import { KnownError } from '@/lib/errors';

export const GET = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);

    if (auth.user.type === 'guest') {
        throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
    }

    const token = AbstractTokenSchema.parse(auth.token);
    if (token.type !== 'api-key' && token.type !== 'access') {
        throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
    }

    const user = UserSchema.parse(auth.user);
    const { searchParams } = new URL(request.url);
    const filters: Record<string, string> = { userId: user.id };

    searchParams.forEach((value, key) => { filters[key] = value; });

    const wells = await WellService.queryWells(filters);
    return NextResponse.json({ wells }, { status: 200 });
});
