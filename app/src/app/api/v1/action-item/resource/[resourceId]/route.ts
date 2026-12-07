export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { ActionItemService } from '@/lib/services/actionItem.service';
import { KnownError } from '@/lib/errors';

export const GET = withErrorHandler(async (_request: NextRequest, { params }: { params: Promise<{ resourceId: string }> }) => {
    const { resourceId } = await params;
    if (!resourceId) {
        throw new KnownError({ message: 'Resource ID is required', code: 400, name: 'ValidationError' });
    }

    const actionItems = await ActionItemService.getResourceActionItems(resourceId);
    return NextResponse.json({ actionItems }, { status: 200 });
});
