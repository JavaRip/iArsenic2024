'use client';

import { AccessToken, UserSummary, UserSummarySchema, UserSummarySort } from '@/models';

export interface UserSummaryQuery {
    search: string;
    type: 'any' | 'admin' | 'user';
    verified: 'any' | 'yes' | 'no';
    sort: UserSummarySort;
    order: 'asc' | 'desc';
}

export interface UserSummariesPage {
    userSummaries: UserSummary[];
    total: number;
    grandTotal: number;
}

export default async function getUserSummaries(
    token: AccessToken | undefined,
    query: UserSummaryQuery,
    page: number,
    pageSize: number,
): Promise<UserSummariesPage> {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token) headers.authorization = `Bearer ${token.id}`;

    const params = new URLSearchParams();
    params.set('page',     String(page));
    params.set('pageSize', String(pageSize));
    params.set('sort',     query.sort);
    params.set('order',    query.order);

    if (query.search)            params.set('search',   query.search);
    if (query.type !== 'any')    params.set('type',     query.type);
    if (query.verified !== 'any') params.set('verified', query.verified === 'yes' ? 'true' : 'false');

    const res = await fetch(`/api/v1/user-summaries?${params.toString()}`, { headers });
    if (!res.ok) throw new Error('Failed to fetch user summaries');

    const data = await res.json();

    const userSummaries: UserSummary[] = [];
    for (const summary of data.userSummaries ?? []) {
        const result = UserSummarySchema.safeParse({ ...summary, createdAt: new Date(summary.createdAt) });
        if (result.success) userSummaries.push(result.data);
        else console.error('Failed to parse user summary', result.error);
    }

    return {
        userSummaries,
        total:      data.total      ?? 0,
        grandTotal: data.grandTotal ?? 0,
    };
}
