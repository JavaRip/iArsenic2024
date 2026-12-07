'use client';

import { AppBar, Stack, Typography, Box, IconButton, Button, Avatar } from '@mui/material';
import { useRouter } from 'next/navigation';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

import NavMenu from './NavMenu';
import { useAuth } from '@/hooks/useAuth/useAuth';
import TranslatableText from '@/components/TranslatableText';
import { useUsers } from '@/hooks/useUsers/useUsers';

export default function HeaderBar(): JSX.Element {
    const router = useRouter();
    const auth = useAuth()
    const {
        data: token,
        isLoading: tokenLoading,
    } = auth.getAccessToken
    const { getUser } = useUsers()

    const {
        data: user,
        isLoading: userLoading,
    } = getUser(token?.userId)

    const [open, setOpen] = useState(false);

    return (
        <AppBar sx={{ marginBottom: '2rem', height: '3rem' }} position='static'>
            <Stack
                paddingLeft='2rem'
                paddingRight='2rem'
                margin='auto'
                width='100%'
                maxWidth='50em'
                justifyContent='space-between'
                direction='row'
                alignItems='center'
            >
                <Stack direction='row' alignItems='center'>
                    <IconButton
                        color='inherit'
                        aria-label='open drawer'
                        onClick={() => setOpen(true)}
                        edge='start'
                        sx={{ mr: 2 }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <NavMenu
                        open={open}
                        setOpen={setOpen}
                        role={user === 'guest' ? undefined : user?.type}
                    />

                    <Typography
                        sx={{ cursor: 'pointer' }}
                        variant='h6'
                        onClick={() => router.push('/')}
                    >
                        iArsenic
                    </Typography>
                </Stack>

                <Box>
                    {(() => {
                        if (userLoading || tokenLoading) {
                            return (
                                <></>
                            )
                        } else if (user) {
                            return (
                                <Button
                                    variant='outlined'
                                    onClick={() => router.push('/profile')}
                                    sx={{
                                        padding: '8px',
                                        minWidth: 'auto',
                                        color: 'whitesmoke',
                                        borderColor: 'whitesmoke',
                                    }}
                                >
                                    <TranslatableText
                                        variant='body1'
                                        english='My Account'
                                        bengali='আমার অ্যাকাউন্ট'
                                    />
                                    {
                                        user !== 'guest' && user.avatarUrl ?
                                            <Avatar
                                                src={user.avatarUrl}
                                                sx={{
                                                    height: '28px',
                                                    width: '28px',
                                                    ml: '12px',
                                                }}
                                            /> :
                                            <AccountCircleIcon
                                                sx={{
                                                    height: '28px',
                                                    width: '28px',
                                                    ml: '12px',
                                                }}
                                            />
                                    }
                                </Button>
                            )
                        } else {
                            return (
                                <Button
                                    variant='outlined'
                                    onClick={() => router.push('/login')}
                                    sx={{
                                        padding: '8px',
                                        minWidth: 'auto',
                                        color: 'whitesmoke',
                                        borderColor: 'whitesmoke',
                                    }}
                                >
                                    <TranslatableText
                                        variant='body1'
                                        english='Login'
                                        bengali='লগইন'
                                    />
                                </Button>
                            )
                        }
                    })()}
                </Box>
            </Stack>
        </AppBar>
    );
}
