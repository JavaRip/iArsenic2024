'use client';

import { Stack } from '@mui/material';
import HeaderBar from '@/components/HeaderBar/HeaderBar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <HeaderBar />
            <Stack
                maxHeight="min-content"
                maxWidth="30rem"
                margin="auto"
                spacing={4}
                direction="column"
                marginBottom="2rem"
                alignItems="center"
            >
                {children}
            </Stack>
        </>
    );
}
