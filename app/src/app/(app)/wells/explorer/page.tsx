'use client';
import { Suspense } from 'react';
import { CircularProgress, Stack } from '@mui/material';
import WellsExplorer from '@/views/WellsExplorer';

export default function Page() {
    return (
        <Suspense fallback={<Stack alignItems="center"><CircularProgress /></Stack>}>
            <WellsExplorer />
        </Suspense>
    );
}
