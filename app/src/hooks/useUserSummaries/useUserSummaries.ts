'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth/useAuth';
import getUserSummariesFn, { UserSummariesPage, UserSummaryQuery } from './getUserSummaries';

export function useUserSummaries(query: UserSummaryQuery, page: number, pageSize: number) {
    const { data: token, isLoading: tokenLoading } = useAuth().getAccessToken;

    return useQuery<UserSummariesPage>({
        queryKey: ['user-summaries', query, page, pageSize],
        queryFn: () => getUserSummariesFn(token, query, page, pageSize),
        enabled: !tokenLoading && !!token,
        refetchOnWindowFocus: false,
        placeholderData: (prev) => prev,
    });
}
