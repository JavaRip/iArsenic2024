'use client';
import { Suspense } from 'react';
import { CircularProgress, Stack } from '@mui/material';
import Profile from '@/views/Profile';

export default function Page() {
    return (
        <Suspense fallback={<Stack alignItems="center"><CircularProgress /></Stack>}>
            <Profile />
        </Suspense>
    );
}
