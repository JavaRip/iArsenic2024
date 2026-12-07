export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { AbstractTokenSchema } from '@/models';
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

    const wells = await WellService.getUserWells(token.userId);
    return NextResponse.json({ wells }, { status: 200 });
});
