import { v4 as uuid4 } from 'uuid';
import { AbstractToken, User } from '@/models';
import { TokenRepo } from '../repositories';
import { KnownError } from '../errors';

const API_TOKEN_TTL = 1000 * 60 * 60 * 24 * 365;

export const TokenService = {
    async createApiKey(
        auth: { user: User; token: AbstractToken },
    ): Promise<AbstractToken> {
        if (auth.user.type !== 'admin') {
            throw new KnownError({
                message: 'Unauthorized',
                code: 403,
                name: 'UnauthorizedError',
            });
        }

        const now = new Date();
        const newApiKey: AbstractToken = {
            id: uuid4(),
            userId: auth.user.id,
            createdAt: now,
            expiresAt: new Date(now.getTime() + API_TOKEN_TTL),
            type: 'api-key',
        };

        return await TokenRepo.create(newApiKey);
    },
};
