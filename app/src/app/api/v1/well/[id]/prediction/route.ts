export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { getAuth } from '@/lib/auth';
import { WellService } from '@/lib/services/well.service';

export const POST = withErrorHandler(async (request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const auth = await getAuth(request);
    const predictedWell = await WellService.generatePrediction(auth, id);
    return NextResponse.json(predictedWell, { status: 200 });
});
