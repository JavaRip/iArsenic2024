'use client';

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth/useAuth";
import { ActionItem } from "@/models";
import getActionItemFn from './getActionItem'
import getResourceActionItemsFn from './getResourceActionItems'
import createActionItemFn from "./createActionItem";
import getUserActionItemsFn, { UserActionItemsPage } from './getUserActionItems'
import getAllActionItemsFn from './getAllActionItems'

// Action item lists poll so new activity shows up without a reload; React
// Query pauses polling while the tab is hidden
const ACTION_ITEMS_REFETCH_MS = 20_000;

export function useActionItems() {
    const auth = useAuth();
    const { data: token } = auth.getAccessToken
    const queryClient = useQueryClient();

    const getActionItem = (actionItemId: string) => {
        return useQuery<ActionItem>({
            queryKey: ['action-item', actionItemId],
            enabled: !!actionItemId,
            queryFn: () => getActionItemFn(token, actionItemId),
        })
    }

    const getResourceActionItems = (resourceId: string) => {
        return useQuery<ActionItem[]>({
            queryKey: ['resource-action-items', resourceId],
            enabled: !!resourceId,
            queryFn: () => getResourceActionItemsFn(token, resourceId),
        })
    }

    const getUserActionItems = (
        userId: string,
        page: number,
        pageSize: number,
        includeDataEvents: boolean,
        search: string,
    ) => {
        return useQuery<UserActionItemsPage>({
            queryKey: ['user-action-items', userId, page, pageSize, includeDataEvents, search],
            enabled: !!userId && !!token,
            queryFn: () => getUserActionItemsFn(token, userId, page, pageSize, includeDataEvents, search),
            placeholderData: (prev) => prev,
            refetchInterval: ACTION_ITEMS_REFETCH_MS,
        })
    }

    const getAllActionItems = (
        page: number,
        pageSize: number,
        includeDataEvents: boolean,
        search: string,
        enabled = true,
    ) => {
        return useQuery<UserActionItemsPage>({
            queryKey: ['all-action-items', page, pageSize, includeDataEvents, search],
            enabled: enabled && !!token,
            queryFn: () => getAllActionItemsFn(token, page, pageSize, includeDataEvents, search),
            placeholderData: (prev) => prev,
            refetchInterval: ACTION_ITEMS_REFETCH_MS,
        })
    }

    const createActionItem = () => {
        return useMutation({
            mutationFn: (data?: Partial<ActionItem>) => {
                return createActionItemFn(token, data)
            },
            onSuccess: (data) => {
                queryClient.invalidateQueries({
                    queryKey: [
                        'resource-action-items',
                        data.resourceId,
                    ],
                })
                queryClient.invalidateQueries({
                    queryKey: ['user-action-items', data.userId],
                })
                queryClient.invalidateQueries({
                    queryKey: ['all-action-items'],
                })
            }
        })
    }

    return {
        createActionItem,
        getActionItem,
        getResourceActionItems,
        getUserActionItems,
        getAllActionItems,
    }
}
