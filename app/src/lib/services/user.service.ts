import { v4 as uuid4 } from 'uuid';
import { KnownError } from '../errors';
import { AccessToken, User, UserSchema, validateModel, Language, Units, VerifyEmailTokenSchema, AccessTokenSchema, AbstractToken } from '@/models';
import { UserRepo, TokenRepo } from '../repositories';
import bcrypt from 'bcrypt';
import sendMail from '../emails/sendMail';
import verifyEmailTemplate from '../emails/templates/verifyEmail';
import getSignedUrl from '../storage/signedUrl';

const ACCESS_TOKEN_TTL = 1000 * 60 * 60 * 24 * 7;

export const UserService = {
    async getById(requestingUser: User | { type: 'guest' }, userId: string): Promise<User> {
        const userRes = await UserRepo.findById(userId);

        if (userRes == null) {
            throw new KnownError({ message: 'User not found', code: 404, name: 'UserNotFoundError' });
        }

        delete userRes.password;

        if (userRes.avatarUrl && !userRes.avatarUrl.startsWith('http')) {
            userRes.avatarUrl = await getSignedUrl('read', userRes.avatarUrl);
        }

        return userRes;
    },

    async getByEmail(email: string): Promise<User> {
        const userRes = await UserRepo.findByEmail(email);

        if (userRes == null) {
            throw new KnownError({ message: 'User not found', code: 404, name: 'UserNotFoundError' });
        }

        delete userRes.password;

        if (userRes.avatarUrl && !userRes.avatarUrl.startsWith('http')) {
            userRes.avatarUrl = await getSignedUrl('read', userRes.avatarUrl);
        }

        return userRes;
    },

    async updateUser(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        userId: string,
        userUpdates: Partial<User>,
    ): Promise<User> {
        if (auth.user.type === 'guest') {
            throw new KnownError({ name: 'Unauthorised', message: 'Login to update existing users', code: 403 });
        }

        if (auth.user.type !== 'admin' && auth.user.id !== userId) {
            throw new KnownError({ name: 'Unauthorised', message: 'Updating users other than self forbidden', code: 403 });
        }

        const user = await UserRepo.findById(userId);
        if (user == null) throw new KnownError({ message: 'User not found', code: 404, name: 'UserNotFoundError' });

        const validatedNewUser = UserSchema.parse({ ...user, ...userUpdates });
        await UserRepo.update(validatedNewUser);
        delete validatedNewUser.password;
        return validatedNewUser;
    },

    async getAllUsers(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
    ): Promise<User[]> {
        if (auth.user.type !== 'admin') {
            throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
        }
        if (!UserRepo.findAll) throw new Error('UserRepo.findAll not implemented');
        const users = await UserRepo.findAll();
        return Promise.all(users.map(async (u) => {
            delete u.password;
            if (u.avatarUrl && !u.avatarUrl.startsWith('http')) {
                u.avatarUrl = await getSignedUrl('read', u.avatarUrl);
            }
            return u;
        }));
    },

    async getAvatarUploadUrl(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        userId: string,
        contentType: string,
    ): Promise<{ signedUrl: string; path: string }> {
        if (auth.user.type === 'guest') throw new KnownError({ name: 'Unauthorised', message: 'Login to upload avatar', code: 403 });
        if (auth.user.type !== 'admin' && (auth.user as User).id !== userId) {
            throw new KnownError({ name: 'Unauthorised', message: 'Cannot upload avatar for another user', code: 403 });
        }

        const ext = contentType === 'image/png' ? '.png' : contentType === 'image/webp' ? '.webp' : '.jpg';
        const path = `users/${userId}/avatar${ext}`;
        const url = await getSignedUrl('write', path, contentType);
        return { signedUrl: url, path };
    },

    async confirmAvatarUpload(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        userId: string,
        avatarPath: string,
    ): Promise<User> {
        if (auth.user.type === 'guest') throw new KnownError({ name: 'Unauthorised', message: 'Login to update avatar', code: 403 });
        if (auth.user.type !== 'admin' && (auth.user as User).id !== userId) {
            throw new KnownError({ name: 'Unauthorised', message: 'Cannot update avatar for another user', code: 403 });
        }

        const user = await UserRepo.findById(userId);
        if (user == null) throw new KnownError({ message: 'User not found', code: 404, name: 'UserNotFoundError' });

        const updatedUser = UserSchema.parse({ ...user, avatarUrl: avatarPath });
        await UserRepo.update(updatedUser);
        delete updatedUser.password;
        const avatarSignedUrl = await getSignedUrl('read', avatarPath);
        return { ...updatedUser, avatarUrl: avatarSignedUrl };
    },
};
