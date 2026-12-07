export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { WellService } from '@/lib/services/well.service';

export const POST = withErrorHandler(async (_request: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const urls = await WellService.getWellImageSignedUrls(id);
    return NextResponse.json({ urls }, { status: 200 });
});
