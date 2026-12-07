'use client';
import { Suspense } from 'react';
import { CircularProgress, Stack } from '@mui/material';
import UserProfile from '@/views/UserProfile';

export default function Page() {
    return (
        <Suspense fallback={<Stack alignItems="center"><CircularProgress /></Stack>}>
            <UserProfile />
        </Suspense>
    );
}
