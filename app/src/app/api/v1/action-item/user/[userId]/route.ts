export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { ActionItemService } from '@/lib/services/actionItem.service';

export const GET = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ userId: string }> }) => {
    const { userId } = await params;
    const auth = await getAuth(request);
    const sp = request.nextUrl.searchParams;

    const result = await ActionItemService.getUserActionItems(
        auth,
        userId,
        Number(sp.get('page') ?? 1) || 1,
        Number(sp.get('pageSize') ?? 10) || 10,
        sp.get('includeDataEvents') === 'true',
        sp.get('search') ?? '',
    );

    return NextResponse.json(result, { status: 200 });
});
