'use client';

import { Box, CircularProgress, Stack } from '@mui/material';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useUsers } from '@/hooks/useUsers/useUsers';
import TranslatableText from '@/components/TranslatableText';
import ActionItemsBrowser from './ActionItemsBrowser';

// Every user's action items; admin only, like All Users
export default function AllActionItems(): JSX.Element {
    const auth = useAuth();
    const { data: token, isLoading: tokenLoading } = auth.getAccessToken;

    const { getUser } = useUsers();
    const { data: currentUser, isLoading: currentUserLoading } = getUser(token?.userId);

    if (tokenLoading || currentUserLoading) {
        return (
            <Stack alignItems='center' mt={4}>
                <CircularProgress />
            </Stack>
        );
    }

    if (!currentUser || currentUser === 'guest' || currentUser.type !== 'admin') {
        return (
            <Box width='100%' textAlign='center' mt={4}>
                <TranslatableText
                    width='100%'
                    variant='h6'
                    english='Access denied. Admin only.'
                    bengali='প্রবেশাধিকার নেই। শুধুমাত্র প্রশাসকের জন্য।'
                />
            </Box>
        );
    }

    return (
        <>
            <TranslatableText
                width='100%'
                textAlign='center'
                variant='h4'
                english='All Action Items'
                bengali='সকল কার্যক্রম'
            />

            <ActionItemsBrowser />
        </>
    );
}
