'use client';

import { Box, Button, CircularProgress, Typography } from '@mui/material';
import { ReactNode, useState } from 'react';
import TranslatableText from '@/components/TranslatableText';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';

interface Props {
    title: ReactNode;
    onNext: () => Promise<boolean | void>;
    children: ReactNode;
    nextDisabled?: boolean;
    nextText?: ReactNode;
}

export default function WellAssessmentPageLayout({
    title,
    onNext,
    children,
    nextDisabled = false,
    nextText = <TranslatableText
        variant="button"
        english="Next Step"
        bengali="পরবর্তী ধাপে যান"
    />,
}: Props): JSX.Element {
    const returnToReview = typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('returnToReview')
        : null;
    const pathname = usePathname();
    const router = useRouter();
    const wellId = pathname?.split('/')[2];

    const [changingPage, setChangingPage] = useState(false)

    return (
        <>
            <Typography marginBottom='1rem' textAlign='center' variant='h4'>
                {title}
            </Typography>

            <Box
                sx={{
                    margin: '0 1rem 1rem 1rem',
                    padding: '1rem',
                    width: '100%',
                    alignItems: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                }}
            >
                {children}
            </Box>

            <Button
                sx={{ width: '90%', height: '4rem' }}
                variant='contained'
                disabled={changingPage || nextDisabled}
                onClick={async () => {
                    setChangingPage(true)
                    try {
                        const navigated = await onNext()
                        if (navigated) return;

                        const currentPath = pathname?.split('?')[0] ?? '';
                        if (returnToReview === 'true' && !currentPath.endsWith('/region')) {
                            router.push(`/well/${wellId}/review`);
                            return;
                        }
                    } catch (error) {
                        console.error('page errors found')
                        console.error(error)
                    }
                    setChangingPage(false)
                }}
            >
                {changingPage ?
                    <CircularProgress /> :
                    nextText
                }
            </Button>
        </>
    );
}
