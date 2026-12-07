'use client';
import { Suspense } from 'react';
import { CircularProgress, Stack } from '@mui/material';
import AllUsers from '@/views/AllUsers';

export default function Page() {
    return (
        <Suspense fallback={<Stack alignItems="center"><CircularProgress /></Stack>}>
            <AllUsers />
        </Suspense>
    );
}
