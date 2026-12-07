import { NextRequest } from 'next/server';
import { TokenRepo } from './repositories/token.repo';
import { UserRepo } from './repositories/user.repo';
import { AbstractToken, User } from '@/models';

export type AuthState =
    | { user: { type: 'guest' }; token: undefined }
    | { user: User; token: AbstractToken };

export async function getAuth(request: NextRequest): Promise<AuthState> {
    const bearerAuth = request.headers.get('authorization');
    const apiKey = request.headers.get('x-api-key');
    const sessionCookie = request.cookies.get('__session')?.value;

    let tokenId: string | undefined;
    let tokenType: 'access' | 'api-key' | 'refresh' | undefined;

    const pathname = new URL(request.url).pathname;

    if (bearerAuth) {
        tokenId = bearerAuth.split(' ')[1];
        tokenType = 'access';
    } else if (apiKey) {
        tokenId = apiKey;
        tokenType = 'api-key';
    } else if (
        pathname.endsWith('/auth/refresh') ||
        pathname.endsWith('/auth/logout')
    ) {
        tokenId = sessionCookie;
        tokenType = 'refresh';
    }

    if (!tokenId) {
        return { user: { type: 'guest' }, token: undefined };
    }

    const token = await TokenRepo.findById(tokenId);
    if (!token) throw new Error('token not found');

    if (token.type !== tokenType) {
        throw new Error(`unexpected token type ${token.type}`);
    }

    if (token.expiresAt < new Date() || token.revokedAt != null) {
        throw new UnauthorizedError();
    }

    const user = await UserRepo.findById(token.userId);
    if (!user) throw new Error('user not found');

    return { user, token };
}

export class UnauthorizedError extends Error {
    constructor() {
        super('Unauthorized');
        this.name = 'UnauthorizedError';
    }
}
