'use client';

import { Box, Button, Stack } from '@mui/material';
import Image from 'next/image';
import TranslatableText from '@/components/TranslatableText';
import { useLanguage } from '@/hooks/useLanguage';

interface props {
    tryAppClick: () => void;
}

export default function CallToAction({ tryAppClick }: props): JSX.Element {
    const { setLanguage } = useLanguage();

    return (
        <Box
            sx={{
                position: 'relative',
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                color: 'white',
                overflow: 'hidden',
            }}
        >
            <Image
                src="/splashPage/man_pumping_well.webp"
                alt="A man pumping a hand-pump tubewell in Bangladesh"
                fill
                priority
                quality={80}
                sizes="100vw"
                style={{ objectFit: 'cover', zIndex: -2 }}
            />
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(165deg, rgba(4,13,8,0.38) 0%, rgba(4,13,8,0.65) 50%, rgba(4,13,8,0.93) 100%)',
                    zIndex: -1,
                }}
            />

            <Stack spacing={{ xs: 3, md: 4 }} alignItems="center" px={{ xs: 3, md: 6 }} maxWidth="820px" mx="auto">
                <Box>
                    <TranslatableText
                        variant="h1"
                        sx={{
                            fontSize: { xs: '4rem', sm: '5.5rem', md: '7rem' },
                            fontWeight: 900,
                            letterSpacing: '-0.03em',
                            lineHeight: 1,
                            color: 'white',
                        }}
                        english="iArsenic"
                        bengali="আই আরসেনিক"
                    />
                    <TranslatableText
                        variant="h5"
                        sx={{
                            mt: 2,
                            color: 'rgba(255,255,255,0.68)',
                            fontWeight: 400,
                            fontSize: { xs: '1rem', md: '1.2rem', lg: '1.45rem' },
                            maxWidth: { xs: '520px', lg: '660px' },
                            mx: 'auto',
                            lineHeight: 1.65,
                        }}
                        english="Instant arsenic risk screening for tubewells in Bangladesh"
                        bengali="আপনার নলকূপের পানিতে আর্সেনিক ঝুঁকি মুহূর্তেই যাচাই করুন"
                    />
                </Box>

                <Stack direction="row" spacing={1.5} flexWrap="wrap" justifyContent="center">
                    {[
                        { lang: 'english' as const, flag: '/british.png', label: 'English' },
                        { lang: 'bengali' as const, flag: '/bangladesh.jpg', label: 'বাংলা' },
                    ].map(({ lang, flag, label }) => (
                        <Button
                            key={lang}
                            onClick={() => setLanguage(lang)}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                px: { xs: 2.5, lg: 3.5 },
                                py: { xs: 1.25, lg: 1.75 },
                                borderRadius: '999px',
                                border: '1px solid rgba(255,255,255,0.28)',
                                color: 'white',
                                fontSize: { xs: '0.9rem', lg: '1.05rem' },
                                fontWeight: 500,
                                bgcolor: 'rgba(255,255,255,0.07)',
                                backdropFilter: 'blur(10px)',
                                textTransform: 'none',
                                minWidth: 0,
                                '&:hover': {
                                    bgcolor: 'rgba(255,255,255,0.15)',
                                    borderColor: 'rgba(255,255,255,0.55)',
                                },
                                transition: 'background 0.15s ease, border-color 0.15s ease',
                            }}
                        >
                            <img src={flag} alt="" style={{ width: 26, height: 'auto', borderRadius: 3, display: 'block' }} />
                            {label}
                        </Button>
                    ))}
                </Stack>

                <Button
                    variant="contained"
                    onClick={tryAppClick}
                    sx={{
                        px: { xs: 4, md: 6, lg: 8 },
                        py: { xs: 1.5, md: 1.75, lg: 2.25 },
                        borderRadius: '999px',
                        fontSize: { xs: '1rem', md: '1.1rem', lg: '1.3rem' },
                        fontWeight: 700,
                        bgcolor: '#1E7A48',
                        color: 'white',
                        textTransform: 'none',
                        boxShadow: '0 4px 24px rgba(30,122,72,0.55)',
                        '&:hover': {
                            bgcolor: '#24924F',
                            boxShadow: '0 8px 36px rgba(30,122,72,0.70)',
                            transform: 'translateY(-2px)',
                        },
                        transition: 'all 0.18s ease',
                    }}
                >
                    <TranslatableText
                        variant="inherit"
                        english="Try the App"
                        bengali="অ্যাপটি ব্যবহার করুন"
                    />
                </Button>
            </Stack>

            <Box
                sx={{
                    position: 'absolute',
                    bottom: 28,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '1px',
                    height: 40,
                    bgcolor: 'rgba(255,255,255,0.25)',
                }}
            />
        </Box>
    );
}
