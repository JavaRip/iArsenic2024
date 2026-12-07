export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { ActionItemService } from '@/lib/services/actionItem.service';
import { ActionItemSchema } from '@/models';

export const POST = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    const body = await request.json();
    const parsed = ActionItemSchema.partial().parse(body);
    const actionItem = await ActionItemService.createActionItem(auth, parsed);
    return NextResponse.json(actionItem, { status: 201 });
});

// GET /api/v1/action-item — admin only; every user's action items, newest
// first, with the same filters as /action-item/user/[userId]
export const GET = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    const sp = request.nextUrl.searchParams;

    const result = await ActionItemService.getAllActionItems(
        auth,
        Number(sp.get('page') ?? 1) || 1,
        Number(sp.get('pageSize') ?? 10) || 10,
        sp.get('includeDataEvents') === 'true',
        sp.get('search') ?? '',
    );

    return NextResponse.json(result, { status: 200 });
});
