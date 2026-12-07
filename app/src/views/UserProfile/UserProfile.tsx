'use client';

import {
    Avatar,
    Box,
    Chip,
    CircularProgress,
    Stack,
    Typography,
} from '@mui/material';
import { useParams } from 'next/navigation';
import { useUsers } from '@/hooks/useUsers/useUsers';
import { useAuth } from '@/hooks/useAuth/useAuth';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';
import UserActivityTabs from './UserActivityTabs';

export default function UserProfile(): JSX.Element {
    const params = useParams<{ id: string }>();
    const userId = params?.id;

    const auth = useAuth();
    const { data: token, isLoading: tokenLoading } = auth.getAccessToken;

    const { getUser } = useUsers();
    const { data: currentUser, isLoading: currentUserLoading } = getUser(token?.userId);
    const { data: profileUser, isLoading: profileLoading } = getUser(userId);

    if (tokenLoading || currentUserLoading || profileLoading) {
        return (
            <Stack alignItems='center' mt={4}>
                <CircularProgress />
            </Stack>
        );
    }

    if (!currentUser || currentUser === 'guest') {
        return (
            <Box width='100%' textAlign='center' mt={4}>
                <TranslatableText
                    width='100%'
                    variant='h6'
                    english='Please login to view this page'
                    bengali='এই পৃষ্ঠা দেখতে অনুগ্রহ করে লগইন করুন'
                />
            </Box>
        );
    }

    if (!profileUser || profileUser === 'guest') {
        return (
            <Box width='100%' textAlign='center' mt={4}>
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english='User not found.'
                    bengali='ব্যবহারকারী পাওয়া যায়নি।'
                />
            </Box>
        );
    }

    const initials = profileUser.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <Stack width="100%" alignItems="center" justifyContent="center">
            <TranslatableText
                width='100%'
                textAlign='center'
                variant='h4'
                mb='1.5rem'
                english='User Profile'
                bengali='ব্যবহারকারীর প্রোফাইল'
            />

            <Stack alignItems='center' mb={3}>
                <Avatar
                    src={profileUser.avatarUrl}
                    sx={{ width: 96, height: 96, fontSize: '2rem' }}
                >
                    {!profileUser.avatarUrl && initials}
                </Avatar>
                <Typography variant='h6' mt={1.5}>{profileUser.name}</Typography>
                <Typography variant='body2' color='text.secondary'>{profileUser.email}</Typography>
            </Stack>

            <PageCard>
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={<><strong>Account Type: </strong>{profileUser.type === 'admin' ? 'Admin' : 'User'}</>}
                    bengali={<><strong>অ্যাকাউন্টের ধরন: </strong>{profileUser.type === 'admin' ? 'প্রশাসক' : 'ব্যবহারকারী'}</>}
                />
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={<><strong>Email Verified: </strong>{profileUser.emailVerified ? 'Yes' : 'No'}</>}
                    bengali={<><strong>ইমেইল যাচাই: </strong>{profileUser.emailVerified ? 'হ্যাঁ' : 'না'}</>}
                />
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={
                        <>
                            <strong>Member Since: </strong>{profileUser.createdAt.toLocaleString('en-GB', {
                                year: 'numeric',
                                month: 'short',
                                day: '2-digit',
                            })}
                        </>
                    }
                    bengali={
                        <>
                            <strong>সদস্যতার তারিখ: </strong>{profileUser.createdAt.toLocaleString('bn-BD', {
                                year: 'numeric',
                                month: 'short',
                                day: '2-digit',
                            })}
                        </>
                    }
                />
                <Stack direction='row' gap={1} alignItems='center' mt={1}>
                    <Chip
                        label={profileUser.type === 'admin' ? 'Admin' : 'User'}
                        size='small'
                        color={profileUser.type === 'admin' ? 'primary' : 'default'}
                    />
                    <Chip
                        label={profileUser.emailVerified ? '✓ Verified' : '✗ Unverified'}
                        size='small'
                        color={profileUser.emailVerified ? 'success' : 'warning'}
                        variant='outlined'
                    />
                </Stack>
            </PageCard>

            <UserActivityTabs userId={profileUser.id} />
        </Stack>
    );
}
