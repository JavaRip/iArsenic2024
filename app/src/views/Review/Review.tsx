'use client';

import { CircularProgress } from '@mui/material';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import ReviewDepth from './Depth';
import ReviewFlooding from './Flooding';
import ReviewRegion from './Region';
import ReviewStaining from './Staining';
import ReviewDrinking from './Drinking';
import ReviewImages from './Images';
import WellDataEntryLayout from "@/components/WellDataEntryLayout";
import TranslatableText from '@/components/TranslatableText';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useWells } from '@/hooks/useWells/useWells';

export default function Review(): JSX.Element {
    const params = useParams<{ id: string }>();
    const wellId = params?.id;
    const router = useRouter();

    const auth = useAuth();
    const { data: token } = auth.getAccessToken;

    const { getWell, getImages } = useWells();
    const { data: well, isLoading } = getWell(wellId);
    getImages(wellId); // warm cache in parallel with well fetch so ReviewImages has no separate load delay

    useEffect(() => {
        if (!well) return;
        if (well.division == null) { router.push(`/well/${wellId}/region`); return; }
        if (well.staining == null) { router.push(`/well/${wellId}/staining`); return; }
        if (well.depth == null) { router.push(`/well/${wellId}/depth`); return; }
        if (well.flooding == null) { router.push(`/well/${wellId}/flooding`); return; }
        if (well.wellInUse == null) { router.push(`/well/${wellId}/well-in-use`); return; }
    }, [well, wellId, router]);

    if (!well || isLoading) {
        return <CircularProgress />;
    }

    async function handleNext() {
        if (token) {
            router.push(`/well/${wellId}`);
        } else {
            router.push(`/well/${wellId}/result`);
        }
        return true;
    }

    return (
        <WellDataEntryLayout
            title={
                <TranslatableText
                    variant="h4"
                    english="Review"
                    bengali="পর্যালোচনা"
                />
            }
            nextText={
                <TranslatableText
                    english="Result"
                    bengali="ফলাফল দেখুন"
                />
            }
            onNext={handleNext}
        >
            <ReviewRegion well={well} />
            <ReviewStaining well={well} />
            <ReviewDepth well={well} />
            {well.depth && well.depth <= 15 &&
                <ReviewFlooding well={well} />
            }
            <ReviewDrinking well={well} />
            {(well.imagePaths?.length ?? 0) > 0 && (
                <ReviewImages well={well} />
            )}
        </WellDataEntryLayout>
    );
}
