export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/apiHandler';
import { ActionItemService } from '@/lib/services/actionItem.service';
import { KnownError } from '@/lib/errors';

export const GET = withErrorHandler(async (_request: NextRequest, { params }: { params: Promise<{ actionItemId: string }> }) => {
    const { actionItemId } = await params;
    if (!actionItemId) {
        throw new KnownError({ message: 'Action ID is required', code: 400, name: 'ValidationError' });
    }

    const actionItem = await ActionItemService.getActionItemById(actionItemId);
    return NextResponse.json(actionItem, { status: 200 });
});
