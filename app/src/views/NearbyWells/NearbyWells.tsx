'use client';

import { CircularProgress, Box, Button, Stack, Skeleton } from '@mui/material';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWells } from '@/hooks/useWells/useWells';
import { Well } from '@/models';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';

const stainingLabel: Record<string, { english: string; bengali: string }> = {
    red:        { english: 'Red staining',     bengali: 'লাল দাগ' },
    black:      { english: 'Black staining',   bengali: 'কালো দাগ' },
    'not sure': { english: 'Staining unclear', bengali: 'দাগ অস্পষ্ট' },
};

function NearbyWellCard({
    well,
    onSelect,
}: {
    well: Well;
    onSelect: () => void;
}): JSX.Element {
    const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
    const [imageLoaded, setImageLoaded] = useState(false);

    useEffect(() => {
        if (!well.imagePaths?.length) return;
        fetch(`/api/v1/self/well/${well.id}/signed-image-urls`, { method: 'POST' })
            .then(r => r.ok ? r.json() : null)
            .then(data => { if (data?.urls?.[0]) setThumbnailUrl(data.urls[0]); })
            .catch(() => {});
    }, [well.id]);

    const stain = well.staining ? stainingLabel[well.staining] : null;

    return (
        <PageCard sx={{ p: 0, overflow: 'hidden', gap: 0 }}>
            <Box sx={{ width: '100%', height: 180, position: 'relative', flexShrink: 0 }}>
                {thumbnailUrl ? (
                    <>
                        {!imageLoaded && (
                            <Skeleton
                                variant='rectangular'
                                width='100%'
                                height={180}
                                sx={{ position: 'absolute', top: 0, left: 0 }}
                            />
                        )}
                        <img
                            src={thumbnailUrl}
                            alt='Well'
                            onLoad={() => setImageLoaded(true)}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                display: imageLoaded ? 'block' : 'none',
                            }}
                        />
                    </>
                ) : (
                    <Skeleton variant='rectangular' width='100%' height={180} />
                )}
            </Box>

            <Stack gap={0.5} p={2} width='100%'>
                {well.depth != null && (
                    <TranslatableText
                        variant='body2'
                        english={`Depth: ${well.depth}m`}
                        bengali={`গভীরতা: ${well.depth} মিটার`}
                    />
                )}
                {stain && (
                    <TranslatableText
                        variant='body2'
                        english={stain.english}
                        bengali={stain.bengali}
                    />
                )}

                <Button
                    variant='contained'
                    fullWidth
                    onClick={onSelect}
                    sx={{ mt: 1 }}
                >
                    <TranslatableText
                        variant='body2'
                        english='This is my well'
                        bengali='এটি আমার নলকূপ'
                    />
                </Button>
            </Stack>
        </PageCard>
    );
}

export default function NearbyWells(): JSX.Element {
    const params = useParams<{ id: string }>();
    const wellId = params?.id;
    const router = useRouter();

    const { getWell, getNearbyWells } = useWells();
    const { data: currentWell } = getWell(wellId);

    const lat = currentWell?.geolocation?.[0];
    const lng = currentWell?.geolocation?.[1];
    const { data: nearbyWells = [], isLoading } = getNearbyWells(lat, lng);

    function continueToNext() {
        router.push(`/well/${wellId}/staining`);
    }

    return (
        <>
            <TranslatableText
                variant='h4'
                textAlign='center'
                marginBottom='0.5rem'
                english='Nearby Wells'
                bengali='কাছের নলকূপ'
            />
            <TranslatableText
                variant='body1'
                textAlign='center'
                marginBottom='1rem'
                color='text.secondary'
                english='Is one of these the well you are standing at?'
                bengali='এগুলির মধ্যে কোনোটি কি আপনি যেখানে দাঁড়িয়ে আছেন সেই নলকূপ?'
            />

            {isLoading && (
                <Stack alignItems='center' py={4}>
                    <CircularProgress />
                </Stack>
            )}

            {!isLoading && nearbyWells.length === 0 && (
                <PageCard>
                    <TranslatableText
                        variant='body1'
                        textAlign='center'
                        english='No other wells found nearby.'
                        bengali='কাছে অন্য কোনো নলকূপ পাওয়া যায়নি।'
                    />
                </PageCard>
            )}

            {!isLoading && nearbyWells.length > 0 && (
                <Stack gap={1} width='100%' alignItems='center'>
                    {nearbyWells.map(well => (
                        <NearbyWellCard
                            key={well.id}
                            well={well}
                            onSelect={() => router.push(`/well/${well.id}`)}
                        />
                    ))}
                </Stack>
            )}

            <Box mt={2} width='100%' display='flex' justifyContent='center'>
                <Button
                    sx={{ width: '90%', height: '4rem' }}
                    variant='contained'
                    disabled={isLoading}
                    onClick={continueToNext}
                >
                    <TranslatableText
                        english={nearbyWells.length > 0 ? 'None of these — continue' : 'Continue'}
                        bengali={nearbyWells.length > 0 ? 'এগুলি নয় — পরবর্তী ধাপে যান' : 'পরবর্তী ধাপে যান'}
                    />
                </Button>
            </Box>
        </>
    );
}
