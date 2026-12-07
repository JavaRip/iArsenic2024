'use client';

import { Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import { useActionItems } from '@/hooks/useActionItems/useActionItems';
import TranslatableText from '@/components/TranslatableText';
import ActionLogItemCard from './ActionLogItemCard';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageCard from '@/components/PageCard';

export default function WellActionLog() {
    const params = useParams<{ id: string }>();
    const wellId = params?.id;
    const router = useRouter();

    const { getResourceActionItems } = useActionItems();

    const {
        data,
        isLoading,
        error,
    } = getResourceActionItems(wellId as string);

    if (isLoading) {
        return (
            <CircularProgress />
        );
    }

    if (
        !wellId ||
        error
    ) {
        console.error('wellId: ')
        console.error(wellId)
        console.error(error)

        return (
            <Stack>
                <Typography>Error loading page data</Typography>
            </Stack>
        );
    }

    return (
        <>
            <Button
                variant='outlined'
                startIcon={<ArrowBackIcon />}
                sx={{ alignSelf: 'start' }}
                onClick={() => router.push(`/well/${wellId}`)}
            >
                <TranslatableText
                    variant='body1'
                    english='Return'
                    bengali='ফিরে যান'
                />
            </Button>

            <PageCard >
                <Button
                    sx={{ width: '90%', height: '4rem', my: '1rem' }}
                    variant="contained"
                    onClick={() => {
                        router.push(`/create-action-item/${wellId}`)
                    }}
                >
                    <TranslatableText
                        variant="body1"
                        english="Add log entry"
                        bengali="লগ এন্ট্রি যোগ করুন"
                    />
                </Button>
            </PageCard>

            {data!
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                .map((d) => {
                    return (
                        <ActionLogItemCard
                            key={d.id}
                            actionItem={d}
                        />
                    )
                }
            )}
        </>
    );
}
