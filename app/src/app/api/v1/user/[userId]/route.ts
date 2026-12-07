export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { UserService } from '@/lib/services/user.service';
import { UserSchema } from '@/models';
import { KnownError } from '@/lib/errors';

export const GET = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ userId: string }> }) => {
    const { userId } = await params;
    const auth = await getAuth(request);
    const user = await UserService.getById(auth.user, userId);
    return NextResponse.json(user, { status: 200 });
});

export const PATCH = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ userId: string }> }) => {
    const { userId } = await params;
    const auth = await getAuth(request);

    if (!auth.token) {
        throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
    }

    const body = await request.json();
    const parsed = UserSchema.partial().safeParse(body);

    if (!parsed.success) {
        return NextResponse.json({ error: true, message: parsed.error.message }, { status: 400 });
    }

    const updatedUser = await UserService.updateUser(auth, userId, parsed.data);
    return NextResponse.json(updatedUser, { status: 200 });
});

export const DELETE = withErrorHandler(async () => {
    throw new KnownError({ message: 'Delete user unimplemented', code: 501, name: 'Unimplemented' });
});
