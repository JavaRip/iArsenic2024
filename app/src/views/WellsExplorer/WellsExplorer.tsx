'use client';

import { Button } from '@mui/material';
import { useRouter } from 'next/navigation';

import TranslatableText from '@/components/TranslatableText';
import { useWells } from '@/hooks/useWells/useWells';
import WellsBrowser from './WellsBrowser';

export default function WellsExplorer(): JSX.Element {
    const router = useRouter();

    const { createWell } = useWells();
    const createWellMutation = createWell();

    async function addWell() {
        const newWell = await createWellMutation.mutateAsync(undefined);
        router.push(`/well/${newWell.id}/region`);
    }

    return (
        <>
            <TranslatableText english='Wells Explorer' bengali='ওয়েলস এক্সপ্লোরার' textAlign='center' variant='h4' />

            <Button onClick={addWell} variant="contained">
                <TranslatableText variant='body1' english='Add Well' bengali='কূপ যোগ করুন' />
            </Button>

            <WellsBrowser />
        </>
    );
}
