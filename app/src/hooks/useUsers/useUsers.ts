'use client';

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "@/hooks/useAuth/useAuth"
import { User, UserSchema } from "@/models"
import getUserFn from './getUser'
import getUsersFn from './getUsers'
import getUserByEmailFn from './getUserByEmail'
import updateUserFn from './updateUser'
import addProfileImageFn from './addProfileImage'

export function useUsers() {
    const auth = useAuth()
    const { data: token } = auth.getAccessToken
    const queryClient = useQueryClient()

    const getUsers = () => {
        return useQuery<User[]>({
            queryKey: ['users'],
            queryFn: () => getUsersFn(token),
        });
    };

    const getUser = (userId?: string) => {
        return useQuery<User | 'guest'>({
            queryKey: ['user', userId],
            enabled: !!userId,
            queryFn: () => getUserFn(token, userId!)
        })
    }

    const getUserByEmail = (email?: string) => {
        return useQuery<User>({
            queryKey: ['user-by-email', email],
            enabled: !!email,
            queryFn: () => getUserByEmailFn(email!),
        })
    }

    const updateUser = () => {
        return useMutation({
            mutationFn: async ({
                userId,
                updates,
            }: {
                userId: string;
                updates: Partial<User>;
            }): Promise<User> => {
                return updateUserFn(
                    token,
                    userId,
                    updates,
                )
            },
            onMutate: async ({ userId, updates }) => {
                await queryClient.cancelQueries({ queryKey: ['user', userId] });

                const previousUser = queryClient.getQueryData<User>([
                    'user',
                    userId,
                ]);

                queryClient.setQueryData<User>(
                    ['user', userId],
                    (old) => {
                        return old
                            ? UserSchema.parse({
                                ...old,
                                ...updates,
                            }) :
                            old
                    }
                );

                return { previousUser };
            },
            onError: (_err, { userId }, context) => {
                if (context?.previousUser) {
                    queryClient.setQueryData(
                        ['user', userId],
                        context.previousUser
                    );
                }
            },
            onSettled: (updatedUser, _error, { userId }) => {
                if (!updatedUser) return;

                // Preserve the signed avatarUrl from the cache — the update endpoint
                // returns the raw DB path, not a re-signed URL.
                const cachedUser = queryClient.getQueryData<User>(['user', userId]);
                const validatedUpdatedUser = UserSchema.parse({
                    ...updatedUser,
                    avatarUrl: cachedUser?.avatarUrl,
                    createdAt: new Date(updatedUser.createdAt),
                })
                queryClient.setQueryData(
                    ['user', userId],
                    validatedUpdatedUser,
                );
                queryClient.setQueryData<User[]>(['users'], (old) =>
                    old?.map((u) => (
                        u.id === updatedUser.id ?
                        validatedUpdatedUser :
                        u
                    ))
                );
            },
        })
    };

    const updateProfileImage = (
        fileInputRef: React.RefObject<HTMLInputElement>,
        setFile: React.Dispatch<React.SetStateAction<File | null>>,
    ) => {
        return useMutation({
            mutationFn: ({
                userId,
                file,
            }: {
                userId: string;
                file: File;
            }) => {
                return addProfileImageFn(token, userId, file);
            },
            onSuccess: () => {
                setFile(null);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
            onSettled: (_avatarUrl, _error, { userId }) => {
                queryClient.invalidateQueries({ queryKey: ['user', userId] });
            },
        });
    };

    return {
        getUsers,
        getUser,
        getUserByEmail,
        updateUser,
        updateProfileImage,
    }
}
