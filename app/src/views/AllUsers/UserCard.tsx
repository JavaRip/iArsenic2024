'use client';

import { Avatar, Box, Card, CardActionArea, Chip, Stack, Tooltip, Typography } from '@mui/material';
import VerifiedIcon from '@mui/icons-material/Verified';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { useRouter } from 'next/navigation';
import TranslatableText from '@/components/TranslatableText';
import { UserSummary } from '@/models';

function Stat({ value, english, bengali }: { value: number, english: string, bengali: string }) {
    return (
        <Box
            sx={{
                minWidth: 76,
                px: 1.5,
                py: 1,
                borderRadius: 2,
                bgcolor: 'action.hover',
                textAlign: 'center',
            }}
        >
            <TranslatableText
                variant='h6'
                fontWeight={700}
                lineHeight={1.2}
                english={value.toLocaleString('en-US')}
                bengali={value.toLocaleString('bn-BD')}
            />
            <TranslatableText
                variant='caption'
                color='text.secondary'
                english={english}
                bengali={bengali}
            />
        </Box>
    );
}

export default function UserCard({ user }: { user: UserSummary }): JSX.Element {
    const router = useRouter();

    const initials = user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const dateOptions: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: '2-digit' };

    return (
        <Card
            variant='outlined'
            sx={{
                mb: 1.5,
                width: '100%',
                borderRadius: 3,
                transition: 'box-shadow 0.2s, border-color 0.2s',
                '&:hover': { boxShadow: 3, borderColor: 'primary.main' },
            }}
        >
            <CardActionArea onClick={() => router.push(`/user/${user.id}`)} sx={{ p: 2 }}>
                <Stack direction='row' alignItems='center' gap={2} flexWrap='wrap'>
                    <Avatar src={user.avatarUrl} sx={{ width: 56, height: 56, fontSize: '1.25rem' }}>
                        {!user.avatarUrl && initials}
                    </Avatar>

                    <Box flex='1 1 180px' minWidth={0}>
                        <Stack direction='row' alignItems='center' gap={1}>
                            <Typography variant='subtitle1' fontWeight={600} noWrap>
                                {user.name}
                            </Typography>
                            {user.type === 'admin' && (
                                <Chip label='Admin' size='small' color='primary' sx={{ height: 20, fontSize: '0.7rem' }} />
                            )}
                        </Stack>

                        <Stack direction='row' alignItems='center' gap={0.5} minWidth={0}>
                            <Typography variant='body2' color='text.secondary' noWrap>
                                {user.email}
                            </Typography>
                            <Tooltip title={user.emailVerified ? 'Email verified' : 'Email not verified'}>
                                {user.emailVerified
                                    ? <VerifiedIcon color='success' sx={{ fontSize: 16 }} />
                                    : <ErrorOutlineIcon color='warning' sx={{ fontSize: 16 }} />}
                            </Tooltip>
                        </Stack>

                        <TranslatableText
                            variant='caption'
                            color='text.secondary'
                            english={`Joined ${user.createdAt.toLocaleDateString('en-GB', dateOptions)}`}
                            bengali={`যোগদান ${user.createdAt.toLocaleDateString('bn-BD', dateOptions)}`}
                        />
                    </Box>

                    <Stack direction='row' gap={1} ml='auto'>
                        <Stat value={user.wellCount} english='wells' bengali='কূপ' />
                        <Stat value={user.actionItemCount} english='action items' bengali='কার্যক্রম' />
                    </Stack>
                </Stack>
            </CardActionArea>
        </Card>
    );
}
