'use client';

import { Typography, Stack, TextField, Button, CircularProgress } from "@mui/material"
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth/useAuth";
import { useUnits } from "@/hooks/useUnits";
import { useLanguage } from "@/hooks/useLanguage";
import Divider from '@mui/material/Divider';
import { useRouter } from 'next/navigation';
import TranslatableText from "@/components/TranslatableText";
import { translateError } from "@/lib/errorTranslations";

export default function LoginSection() {
    const router = useRouter();
    const auth = useAuth()
    const loginEmailPassword = auth.loginEmailPassword;

    const [error, setError] = useState<string | null>(null);
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");
    const [progress, setProgress] = useState(0);

    const [authenticating, setAuthenticating] = useState(false)

    const { language } = useLanguage()
    const { units } = useUnits()

    const loginGoogle = auth.loginGoogle;
    const googleBtnRef = useRef<HTMLDivElement | null>(null);

    async function handleLogin() {
        setAuthenticating(true);
        setError(null)

        if (loginEmail == "") {
            setError(language === 'bengali' ? 'অনুগ্রহ করে ইমেইল দিন' : 'Please provide email')
            setAuthenticating(false)
            return
        }

        if (loginPassword == "") {
            setError(language === 'bengali' ? 'অনুগ্রহ করে পাসওয়ার্ড দিন' : 'Please provide password')
            setAuthenticating(false)
            return
        }

        try {
            loginEmailPassword.mutate(
                { email: loginEmail, password: loginPassword },
                {
                    onError: (err: unknown) => {
                        console.error(err);
                        setError((err as Error).message || (language === 'bengali' ? 'লগইন ব্যর্থ হয়েছে' : 'Login failed'));
                    },
                }
            );
        } finally {
            setAuthenticating(false)
        }
    };

    useEffect(() => {
        /* global google */
        if (typeof window === 'undefined' || !window.google || !googleBtnRef.current) return;

        google.accounts.id.initialize({
            client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
            callback: (response: { credential: string }) => {
                const googleIdToken = response.credential;

                loginGoogle.mutate({
                    googleIdToken,
                    language,
                    units,
                }, {
                    onError: (err) => {
                        console.error("Google login failed", err);
                        setError((err as Error).message || 'Login failed');
                    },
                });
            },
        });

        google.accounts.id.renderButton(googleBtnRef.current, {
            type: 'standard',
            theme: "filled_blue",
            size: "large",
            width: 240,
        });
    }, [loginGoogle]);

    useEffect(() => {
        if (
            !loginEmailPassword.isSuccess &&
            !loginGoogle.isSuccess
        ) return;

        setProgress(0);

        const start = Date.now();
        const duration = 2000;

        const interval = setInterval(() => {
            const elapsed = Date.now() - start;
            const percent = Math.min((elapsed / duration) * 100, 100);
            setProgress(percent);

            if (percent === 100) {
                clearInterval(interval);
                router.push("/landing");
            }
        }, 64);

        return () => clearInterval(interval);
    }, [
        loginEmailPassword.isSuccess,
        loginGoogle.isSuccess,
    ]);

    return (
        <>
            <TranslatableText
                variant="h5"
                english='Login'
                bengali='লগইন'
                mb={2}
            />

            {error && (
                <TranslatableText
                    color="error"
                    mb={2}
                    english={error}
                    bengali={translateError(error, 'bengali')}
                />
            )}

            {(
                loginEmailPassword.isSuccess ||
                loginGoogle.isSuccess
            ) && (
                <Stack direction='row' justifyContent='center'>
                    <TranslatableText
                        mb={2}
                        mr={2}
                        color="primary"
                        english="Login Successful"
                        bengali="লগইন সফল হয়েছে"
                    />

                    <CircularProgress
                        variant="determinate"
                        size={24}
                        thickness={4}
                        value={progress}
                    />
                </Stack>
            )}

            <Stack
                spacing={2}
            >
                <TextField
                    label={<TranslatableText english="Email" bengali="ইমেইল" />}
                    type="email"
                    fullWidth
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                />

                <TextField
                    label={<TranslatableText english="Password" bengali="পাসওয়ার্ড" />}
                    type="password"
                    fullWidth
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                />

                <Button
                    sx={{ height: '4rem' }}
                    variant='contained'
                    disabled={loginEmailPassword.isPending}
                    onClick={handleLogin}
                    fullWidth
                >
                    {authenticating ? (
                        <CircularProgress />
                    ): (
                        <TranslatableText variant="body1" english="Login" bengali="লগইন" />
                    )}
                </Button>

                <Button
                    sx={{ height: '4rem' }}
                    variant='outlined'
                    onClick={() => router.push('/forgot-password')}
                    fullWidth
                >
                    <TranslatableText variant="body1" english="Forgot Password" bengali="পাসওয়ার্ড ভুলে গেছেন?" />
                </Button>
            </Stack>

            <Divider
                sx={{
                    width: '100%',
                    marginTop: 2,
                    marginBottom: 2,
                }}
            />

            <TranslatableText
                variant="h5"
                mb={2}
                english="Login with Google"
                bengali="গুগল দিয়ে লগইন করুন"
            />

            <Stack spacing={2} mb={4}>

                {loginGoogle.isPending ? (
                    <Stack
                        direction="column"
                        alignContent="center"
                        justifyContent="center"
                    >
                        <CircularProgress />
                    </Stack>
                ) : (
                    <div ref={googleBtnRef} />
                )}
            </Stack>
        </>
    )
}
