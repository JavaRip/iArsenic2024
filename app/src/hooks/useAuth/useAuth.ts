'use client';

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AccessToken } from "@/models";
import loginEmailPasswordFn from "./loginEmailPassword";
import loginGoogleFn from "./loginGoogle";
import refreshAccessTokenFn from "./refreshAccessToken";
import registerEmailPasswordFn from "./registerEmailPassword";
import forgotPasswordFn from "./forgotPassword";
import resetPasswordFn from "./resetPassword";
import verifyEmailFn from "./verifyEmail"
import logoutFn from "./logout"

export function useAuth() {
    const queryClient = useQueryClient();

    const loginEmailPassword = useMutation({
        mutationFn: ({
            email,
            password,
        }: {
            email: string;
            password: string;
        }) => loginEmailPasswordFn(email, password),
        onSuccess: ({ accessToken, user }) => {
            queryClient.setQueryData(['auth', 'accessToken'], accessToken)
            queryClient.setQueryData(['user', user.id], user)
            getAccessToken.refetch()
        }
    });

    const loginGoogle = useMutation({
        mutationFn: ({
            googleIdToken,
            language,
            units,
        }: {
            googleIdToken: string;
            language: 'english' | 'bengali',
            units: 'meters' | 'feet',
        }) =>
            loginGoogleFn({
                googleIdToken,
                language,
                units,
            }),
        onSuccess: (accessToken) => {
            queryClient.setQueryData(['auth', 'accessToken'], accessToken)
            getAccessToken.refetch()
        }
    })

    const registerEmailPassword = useMutation({
        mutationFn: (data: {
            email: string,
            password: string,
            language: 'english' | 'bengali',
            units: 'meters' | 'feet',
            username: string,
        }) =>
            registerEmailPasswordFn(data),
        });

    const getAccessToken = useQuery<AccessToken | undefined>({
        queryFn: async () => (await refreshAccessTokenFn()) ?? undefined,
        queryKey: ['auth', 'accessToken'],
        refetchInterval: 1000 * 60 * 10, // 10 minutes
        refetchOnWindowFocus: false,
        refetchIntervalInBackground: true,
        retry: false,
        staleTime: 1000 * 60 * 10, // match refetchInterval — prevents refetch on every component mount
    })

    const forgotPassword = useMutation({
        mutationFn: (email: string) => forgotPasswordFn(email),
    });

    const resetPassword = useMutation({
        mutationFn: ({
            resetPasswordToken,
            newPassword,
        } : {
            resetPasswordToken: string,
            newPassword: string,
        }) => resetPasswordFn(
            resetPasswordToken,
            newPassword,
        ),
    });

    const verifyEmail = useMutation({
        mutationFn: ({
            verifyEmailToken,
        } : {
            verifyEmailToken: string,
        }) => verifyEmailFn(
            verifyEmailToken,
        ),
    });

    const logout = useMutation({
        mutationFn: () => logoutFn(),
        onSettled: () => {
            queryClient.clear();
            window.location.href = '/login';
        },
    });

    return {
        forgotPassword,
        getAccessToken,
        loginEmailPassword,
        loginGoogle,
        registerEmailPassword,
        resetPassword,
        verifyEmail,
        logout,
    };
}

export function useRequireAuth() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { getAccessToken } = useAuth();

    useEffect(() => {
        if (getAccessToken.isLoading) return;
        if (getAccessToken.data === undefined) {
            queryClient.clear();
            router.push('/login');
        }
    }, [getAccessToken.isLoading, getAccessToken.data]);
}
