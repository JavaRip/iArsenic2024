'use client';

import { ActionItemSchema, ActionItem, AccessToken } from "@/models";
import { UserActionItemsPage } from './getUserActionItems';

// Admin only: every user's action items
export default async function getAllActionItems(
    token: AccessToken | undefined,
    page: number,
    pageSize: number,
    includeDataEvents: boolean,
    search: string,
): Promise<UserActionItemsPage> {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    }

    if (token) {
        headers.authorization = `Bearer ${token.id}`
    }

    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (includeDataEvents) params.set('includeDataEvents', 'true');
    if (search) params.set('search', search);

    const res = await fetch(`/api/v1/action-item?${params.toString()}`, {
        headers,
    });

    if (!res.ok) {
        throw new Error('Failed to fetch action items');
    }

    const data = await res.json();

    const actionItems: ActionItem[] = [];

    for (const actionItem of data.actionItems ?? []) {
        const result = ActionItemSchema.safeParse({
            ...actionItem,
            createdAt: new Date(actionItem.createdAt),
        })

        if (result.success) actionItems.push(result.data)
        else console.error('Failed to parse action item', result.error)
    }

    return { actionItems, total: data.total ?? 0 };
}
