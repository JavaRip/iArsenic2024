'use client';

import { Typography, Stack, TextField, Button, CircularProgress } from "@mui/material";
import TranslatableText from "@/components/TranslatableText";
import { translateError } from "@/lib/errorTranslations";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { useUnits } from "@/hooks/useUnits";
import validatePassword from "@/utils/validateNewPassword";
import { useRouter } from 'next/navigation';

export default function RegisterSection() {
    const router = useRouter();
    const auth = useAuth()
    const registerEmailPassword = auth.registerEmailPassword;

    const { language } = useLanguage()
    const { units } = useUnits()

    const [error, setError] = useState<string | null>(null);
    const [registerEmail, setRegisterEmail] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");
    const [registerName, setRegisterName] = useState("");
    const [progress, setProgress] = useState(0);

    const handleRegister = () => {
        setError(null);

        if (registerEmail == "") {
            setError(language === 'bengali' ? 'অনুগ্রহ করে ইমেইল দিন' : 'Please provide email')
            return
        }

        if (registerName == "") {
            setError(language === 'bengali' ? 'অনুগ্রহ করে নাম দিন' : 'Please provide name')
            return
        }

        if (registerPassword == "") {
            setError(language === 'bengali' ? 'অনুগ্রহ করে পাসওয়ার্ড দিন' : 'Please provide password')
            return
        }

        const passwordError = validatePassword(registerPassword)

        if (passwordError) {
            setError(passwordError)
            return
        }

        registerEmailPassword.mutate(
            {
                password: registerPassword,
                email: registerEmail,
                language,
                units,
                username: registerName,
            },
            {
                onError: (err: unknown) => {
                    console.error(err);
                    setError((err as Error).message || (language === 'bengali' ? 'নিবন্ধন ব্যর্থ হয়েছে' : 'Register failed'));
                },
            }
        );
    };

    useEffect(() => {
        if (
            !registerEmailPassword.isSuccess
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
        registerEmailPassword.isSuccess,
    ]);
    return (
        <Stack width="100%" alignItems="center" justifyContent="center">
            <TranslatableText
                variant="h5"
                mb={2}
                english="Register"
                bengali="নিবন্ধন করুন"
            />

            {error && (
                <TranslatableText
                    color="error"
                    mb={4}
                    english={error}
                    bengali={translateError(error, 'bengali')}
                />
            )}

            {registerEmailPassword.isSuccess && (
                <Stack direction='row' justifyContent='center'>
                    <TranslatableText
                        mb={2}
                        mr={2}
                        color="primary"
                        english="Register Successful"
                        bengali="নিবন্ধন সফল হয়েছে"
                    />

                    <CircularProgress
                        variant="determinate"
                        size={24}
                        thickness={4}
                        value={progress}
                    />
                </Stack>
            )}

            <Stack spacing={2} mb={4}>
                <TextField
                    label={<TranslatableText english="Email" bengali="ইমেইল" />}
                    type="email"
                    fullWidth
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                />

                <TextField
                    label={<TranslatableText english="Name" bengali="নাম" />}
                    type="name"
                    fullWidth
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                />

                <TextField
                    label={<TranslatableText english="Password" bengali="পাসওয়ার্ড" />}
                    type="password"
                    fullWidth
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                />

                <Button
                    sx={{ height: '4rem' }}
                    variant="contained"
                    fullWidth
                    onClick={handleRegister}
                    disabled={registerEmailPassword.isPending}
                >
                    {registerEmailPassword.isPending ? (
                        <CircularProgress />
                    ) : (
                        <TranslatableText variant="body1" english="Register" bengali="নিবন্ধন করুন" />
                    )}
                </Button>
            </Stack>
        </Stack>
    )
}
