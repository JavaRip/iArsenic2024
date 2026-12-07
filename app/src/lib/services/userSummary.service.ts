import { KnownError } from '../errors';
import { AbstractToken, User } from '@/models';
import { UserSummaryRepo, UserSummaryFilters, UserSummaryPage } from '../repositories/userSummary.repo';
import getSignedUrl from '../storage/signedUrl';

export const UserSummaryService = {
    async getPage(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        filters: UserSummaryFilters,
    ): Promise<UserSummaryPage> {
        if (auth.user.type !== 'admin') {
            throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
        }

        const result = await UserSummaryRepo.findPage({
            ...filters,
            search: filters.search?.trim().slice(0, 200) || undefined,
            page: Math.max(1, filters.page),
            pageSize: Math.min(100, Math.max(1, filters.pageSize)),
        });

        await Promise.all(result.userSummaries.map(async (u) => {
            if (u.avatarUrl && !u.avatarUrl.startsWith('http')) {
                u.avatarUrl = await getSignedUrl('read', u.avatarUrl);
            }
        }));

        return result;
    },
};
