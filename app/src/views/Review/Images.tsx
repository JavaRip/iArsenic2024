'use client';

import { Box, Button, CircularProgress } from '@mui/material';
import { useRouter } from 'next/navigation';
import PageCard from '@/components/PageCard';
import TranslatableText from '@/components/TranslatableText';
import PhotoItem from '@/components/PhotoItem';
import { Well } from '@/models';
import { useWells } from '@/hooks/useWells/useWells';

interface Props {
    well: Well;
}

export default function ReviewImages({ well }: Props) {
    const router = useRouter();
    const { getImages } = useWells();
    const { data: imageUrls = [], isLoading } = getImages(well.id);

    return (
        <PageCard>
            <TranslatableText
                width='100%'
                variant='h6'
                gutterBottom
                english='Photos'
                bengali='ছবি'
            />

            {isLoading ? (
                <CircularProgress size={24} />
            ) : (
                <Box display='flex' flexWrap='wrap' gap={1} justifyContent='center'>
                    {imageUrls.map((url, i) => (
                        <PhotoItem key={url} url={url} index={i} onDelete={async () => {}} deletable={false} />
                    ))}
                </Box>
            )}

            <Box display='flex' justifyContent='center' width='100%' mt={2}>
                <Button
                    variant='outlined'
                    sx={{ width: '80%', height: '3rem' }}
                    onClick={() => router.push(`/well/${well.id}/upload-image`)}
                >
                    <TranslatableText
                        variant='body1'
                        english='Edit Photos'
                        bengali='ছবি সম্পাদনা করুন'
                    />
                </Button>
            </Box>
        </PageCard>
    );
}
