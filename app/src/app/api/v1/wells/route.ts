export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';
import { User } from '@/models';

export const GET = withErrorHandler(async (request: NextRequest) => {
    const auth = await getAuth(request);
    const sp = request.nextUrl.searchParams;

    const str  = (k: string) => sp.get(k) || undefined;
    const bool = (k: string) => sp.get(k) === 'true' ? true : undefined;
    const num  = (k: string) => sp.has(k) ? Number(sp.get(k)) : undefined;

    const result = await WellService.getFilteredWells({
        userId:    auth.user.type !== 'guest' ? (auth.user as User).id : undefined,
        uploaderId: str('uploaderId'),
        wellInUse: bool('wellInUse'),
        flooding:  str('flooding') as 'yes' | 'no' | undefined,
        staining:  str('staining') as 'black' | 'red' | undefined,
        geolocated: bool('geolocated'),
        hasImages:  bool('hasImages'),
        complete:   bool('complete'),
        aboveDepth: num('aboveDepth'),
        belowDepth: num('belowDepth'),
        afterDate:  str('afterDate'),
        beforeDate: str('beforeDate'),
        ownWells:   bool('ownWells'),
        guestWells: str('guestWells') as 'only' | 'exclude' | undefined,
        riskLevels: sp.has('risk') ? (sp.get('risk') ?? '').split(',').filter(Boolean) : undefined,
        division:   str('division'),
        district:   str('district'),
        upazila:    str('upazila'),
        union:      str('union'),
        mouza:      str('mouza'),
        page:     Number(sp.get('page')     ?? 1),
        pageSize: Number(sp.get('pageSize') ?? 10),
    });

    return NextResponse.json(result, { status: 200 });
});
