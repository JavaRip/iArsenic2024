'use client';

import { useState, useEffect } from "react";
import { CircularProgress, Stack } from "@mui/material";
import { useParams, useRouter } from 'next/navigation';
import TranslatableText from "@/components/TranslatableText";
import { translateError } from "@/lib/errorTranslations";
import { useAuth } from "@/hooks/useAuth/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

export default function VerifyEmail() {
    const params = useParams<{ id: string }>();
    const verifyEmailToken = params?.id;
    const router = useRouter();
    const { language } = useLanguage()

    const auth = useAuth()
    const { verifyEmail } = auth

    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        async function verifyEmailEffect() {
            if (!verifyEmailToken) {
                setError(language === 'english'
                    ? 'No verify email token in url'
                    : 'ইউআরএলে কোনো ইমেইল ভেরিফিকেশন টোকেন নেই'
                )
                return
            }

            await verifyEmail.mutateAsync({ verifyEmailToken })
        }

        verifyEmailEffect()
    }, [verifyEmailToken])

    useEffect(() => {
        if (
            !verifyEmail.isSuccess
        ) return

        setProgress(0)

        const start = Date.now()
        const duration = 2000

        const interval = setInterval(() => {
            const elapsed = Date.now() - start
            const percent = Math.min((elapsed / duration) * 100, 100);
            setProgress(percent);

            if (percent === 100) {
                clearInterval(interval);
                router.push("/login");
            }
        }, 64)

        return () => clearInterval(interval);
    }, [
        verifyEmail.isSuccess,
    ])

    return (
        <Stack width="100%" alignItems="center" justifyContent="center">
            <TranslatableText
                mb='1rem'
                textAlign='center'
                variant='h4'
                english='Verify Email'
                bengali='ইমেইল যাচাই করুন'
            />

            {error && (
                <TranslatableText
                    mb='1rem'
                    textAlign='center'
                    color='error'
                    error={true}
                    english={error}
                    bengali={translateError(error, 'bengali')}
                />
            )}

            {verifyEmail.isSuccess && (
                <Stack direction='row' justifyContent='center'>
                    <TranslatableText
                        mb={2}
                        mr={2}
                        color='primary'
                        textAlign='center'
                        english='Email verified successfully'
                        bengali='ইমেইল সফলভাবে যাচাই হয়েছে'
                    />

                    <CircularProgress
                        variant="determinate"
                        size={24}
                        thickness={4}
                        value={progress}
                    />
                </Stack>
            )}
        </Stack>
    );
}
