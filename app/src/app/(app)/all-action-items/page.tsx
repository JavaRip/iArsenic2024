'use client';
import { Suspense } from 'react';
import { CircularProgress, Stack } from '@mui/material';
import AllActionItems from '@/views/ActionItems';

export default function Page() {
    return (
        <Suspense fallback={<Stack alignItems="center"><CircularProgress /></Stack>}>
            <AllActionItems />
        </Suspense>
    );
}
