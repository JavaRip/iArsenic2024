export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { UserService } from '@/lib/services/user.service';

export const GET = withErrorHandler(async (request: NextRequest) => {
    const email = request.nextUrl.searchParams.get('email');

    if (email) {
        const user = await UserService.getByEmail(email);
        return NextResponse.json({ user }, { status: 200 });
    }

    const auth = await getAuth(request);
    const users = await UserService.getAllUsers(auth);
    return NextResponse.json({ users }, { status: 200 });
});
