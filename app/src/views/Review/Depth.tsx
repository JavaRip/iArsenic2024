'use client';

import { Box, Button, Stack } from "@mui/material";
import { useRouter } from 'next/navigation';
import PageCard from "@/components/PageCard";
import TranslatableText from "@/components/TranslatableText";
import { Well } from "@/models";
import { useUnits } from "@/hooks/useUnits";

interface props {
    well: Well;
}

export default function ReviewDepth({ well }: props) {
    const router = useRouter();
    const { units } = useUnits();
    const depth = well.depth as number;
    const depthEn = units === 'feet' ? `${(depth * 3.281).toFixed(0)} ft` : `${depth} m`;
    const depthBn = units === 'feet' ? `${(depth * 3.281).toFixed(0)} ফুট` : `${depth} মিটার`;
    return (
        <PageCard>
            <Stack width='100%'>
                <TranslatableText
                    variant="h6"
                    gutterBottom
                    english='Depth'
                    bengali='নল্কুপের গভীরতা'
                />

                <TranslatableText
                    variant="body1"
                    english={<><strong>Depth</strong> {depthEn}</>}
                    bengali={<><strong>গভীরতা</strong> {depthBn}</>}
                />

                <Box display="flex" justifyContent="center" mt={4}>
                    <Button
                        sx={{ width: '80%', height: '3rem' }}
                        variant="outlined"
                        onClick={() => {
                            router.push(`/well/${well.id}/depth?returnToReview=true`);
                        }}
                    >
                        <TranslatableText
                            variant="body1"
                            english='Edit Depth'
                            bengali='গভীরতা সম্পাদন করুন'
                        />
                    </Button>
                </Box>
            </Stack>
        </PageCard>
    );
}
