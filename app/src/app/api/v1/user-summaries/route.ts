export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { UserSummaryService } from '@/lib/services/userSummary.service';
import { DEFAULT_USER_SUMMARY_SORT, USER_SUMMARY_SORTS, UserSummarySort } from '@/models';

// GET /api/v1/user-summaries — admin only; users with well and action item
// counts, filtered, sorted and paginated
export const GET = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    const sp = request.nextUrl.searchParams;

    const type = sp.get('type');
    const verified = sp.get('verified');
    const sort = sp.get('sort') as UserSummarySort | null;

    const result = await UserSummaryService.getPage(auth, {
        search:   sp.get('search') ?? undefined,
        type:     type === 'admin' || type === 'user' ? type : undefined,
        verified: verified === 'true' ? true : verified === 'false' ? false : undefined,
        sort:     sort && USER_SUMMARY_SORTS.includes(sort) ? sort : DEFAULT_USER_SUMMARY_SORT,
        order:    sp.get('order') === 'asc' ? 'asc' : 'desc',
        page:     Number(sp.get('page') ?? 1) || 1,
        pageSize: Number(sp.get('pageSize') ?? 10) || 10,
    });

    return NextResponse.json(result, { status: 200 });
});
