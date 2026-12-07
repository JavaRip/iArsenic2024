import { v4 as uuid4 } from 'uuid';
import { KnownError } from '../errors';
import { AbstractToken, ActionItem, ActionItemSchema, User } from '@/models';
import { ActionItemRepo, ActionItemPageFilters } from '../repositories/actionItem.repo';

// Clamp paging and trim search before it reaches the query
function pageFilters(filters: ActionItemPageFilters): ActionItemPageFilters {
    return {
        ...filters,
        page: Math.max(1, filters.page),
        pageSize: Math.min(100, Math.max(1, filters.pageSize)),
        search: filters.search.trim().slice(0, 200),
    };
}

export const ActionItemService = {
    async createActionItem(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        createActionItem: Partial<ActionItem>,
    ) {
        if (!createActionItem?.resourceId) throw new Error('Cannot create action item with no resourceId');
        if (!createActionItem?.message) throw new Error('Cannot create action item with no message');

        const actionItem = ActionItemSchema.parse({
            createdAt: new Date(),
            id: createActionItem?.id || uuid4(),
            message: createActionItem.message,
            resourceId: createActionItem.resourceId,
            type: createActionItem.type,
            userId: createActionItem.userId || (auth.user.type === 'guest' ? 'guest' : auth.user.id),
        });

        return await ActionItemRepo.create(actionItem);
    },

    async getActionItemById(id: string) {
        const actionItem = await ActionItemRepo.findById(id);

        if (!actionItem) {
            throw new KnownError({
                message: 'Action Item not found',
                code: 404,
                name: 'ActionItemNotFoundError',
            });
        }

        return ActionItemSchema.parse(actionItem);
    },

    async getUserActionItems(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        userId: string,
        page: number,
        pageSize: number,
        includeDataEvents: boolean,
        search: string,
    ) {
        // Matches the profile page, which is only shown to logged-in users
        if (auth.user.type === 'guest') {
            throw new KnownError({ message: 'Login to view user activity', code: 403, name: 'UnauthorizedError' });
        }

        return await ActionItemRepo.findPage(pageFilters({ userId, page, pageSize, includeDataEvents, search }));
    },

    async getAllActionItems(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        page: number,
        pageSize: number,
        includeDataEvents: boolean,
        search: string,
    ) {
        // Every user's activity, so admins only (matches the All Users page)
        if (auth.user.type !== 'admin') {
            throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
        }

        return await ActionItemRepo.findPage(pageFilters({ page, pageSize, includeDataEvents, search }));
    },

    async getResourceActionItems(resourceId: string) {
        return await ActionItemRepo.getByQuery([['resourceId', '==', resourceId]]);
    },
};
