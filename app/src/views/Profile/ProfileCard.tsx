'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Slider,
    Stack,
    Typography,
} from '@mui/material';
import CreateIcon from '@mui/icons-material/Create';
import LogoutIcon from '@mui/icons-material/Logout';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import PageCard from '@/components/PageCard';
import TranslatableText from '@/components/TranslatableText';
import { User } from '@/models';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useUsers } from '@/hooks/useUsers/useUsers';
import { useRouter } from 'next/navigation';

async function getCroppedImg(imageSrc: string, pixelCrop: Area): Promise<File> {
    const image = new Image();
    image.src = imageSrc;
    await new Promise<void>((resolve) => {
        image.onload = () => resolve();
    });
    const canvas = document.createElement('canvas');
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(
        image,
        pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height,
        0, 0, pixelCrop.width, pixelCrop.height,
    );
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) { reject(new Error('Canvas is empty')); return; }
            resolve(new File([blob], 'avatar.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.9);
    });
}

interface Props {
    user: User;
    setEditMode: (editMode: boolean) => void;
}

export default function ProfileCard({ user, setEditMode }: Props): JSX.Element {
    const router = useRouter();
    const logout = useAuth().logout;
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [, setRawFile] = useState<File | null>(null);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [avatarPending, setAvatarPending] = useState(false);
    const avatarUrlAtUploadStart = useRef<string | undefined>(undefined);

    const { updateProfileImage } = useUsers();
    const uploadMutation = updateProfileImage(fileInputRef, setRawFile);

    // Clear avatar pending state only once the new image has actually loaded in the browser
    useEffect(() => {
        if (!avatarPending) return;
        if (user.avatarUrl === avatarUrlAtUploadStart.current) return;
        if (!user.avatarUrl) { setAvatarPending(false); return; }
        const img = new Image();
        img.onload = () => setAvatarPending(false);
        img.onerror = () => setAvatarPending(false);
        img.src = user.avatarUrl;
    }, [user.avatarUrl, avatarPending]);

    const initials = user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    function handleAvatarClick() {
        fileInputRef.current?.click();
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setRawFile(file);
        const reader = new FileReader();
        reader.onload = () => setImageSrc(reader.result as string);
        reader.readAsDataURL(file);
    }

    const onCropComplete = useCallback((_: Area, pixels: Area) => {
        setCroppedAreaPixels(pixels);
    }, []);

    async function handleCropConfirm() {
        if (!imageSrc || !croppedAreaPixels) return;
        const croppedFile = await getCroppedImg(imageSrc, croppedAreaPixels);
        avatarUrlAtUploadStart.current = user.avatarUrl;
        setAvatarPending(true);
        uploadMutation.mutate(
            { userId: user.id, file: croppedFile },
            {
                onSuccess: () => setImageSrc(null),
                onError: () => setAvatarPending(false),
            },
        );
    }

    function handleCropCancel() {
        setImageSrc(null);
        setRawFile(null);
        uploadMutation.reset();
        if (fileInputRef.current) fileInputRef.current.value = '';
    }

    async function handleLogout() {
        try {
            await logout.mutateAsync();
            router.push('/landing');
            location.reload();
        } catch (err) {
            console.error('Logout failed', err);
        }
    }

    return (
        <Stack width="100%" alignItems="center" justifyContent="center">
            <TranslatableText
                width='100%'
                textAlign='center'
                variant='h4'
                mb='1.5rem'
                english='Profile'
                bengali='প্রোফাইল'
            />

            <Stack alignItems='center' mb={3}>
                <Box position='relative' display='inline-block'>
                    <Avatar
                        src={user.avatarUrl}
                        sx={{ width: 96, height: 96, fontSize: '2rem', cursor: avatarPending ? 'default' : 'pointer' }}
                        onClick={avatarPending ? undefined : handleAvatarClick}
                    >
                        {!user.avatarUrl && initials}
                    </Avatar>
                    {avatarPending ? (
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                bgcolor: 'background.paper',
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: '50%',
                                width: 28,
                                height: 28,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <CircularProgress size={16} />
                        </Box>
                    ) : (
                        <IconButton
                            size='small'
                            onClick={handleAvatarClick}
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                bgcolor: 'background.paper',
                                border: '1px solid',
                                borderColor: 'divider',
                                '&:hover': { bgcolor: 'action.hover' },
                            }}
                        >
                            <CameraAltIcon fontSize='small' />
                        </IconButton>
                    )}
                </Box>

                <Typography variant='h6' mt={1.5}>{user.name}</Typography>
                <Typography variant='body2' color='text.secondary'>{user.email}</Typography>
            </Stack>

            <input
                ref={fileInputRef}
                type='file'
                accept='image/*'
                style={{ display: 'none' }}
                onChange={handleFileChange}
            />

            <Dialog open={!!imageSrc} fullWidth maxWidth='sm'>
                <DialogTitle>
                    <TranslatableText
                        width='100%'
                        variant='body1'
                        english='Crop Profile Photo'
                        bengali='প্রোফাইল ছবি ক্রপ করুন'
                    />
                </DialogTitle>
                <DialogContent sx={{ p: 0 }}>
                    {imageSrc && (
                        <Box position='relative' width='100%' height={320} bgcolor='black'>
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                aspect={1}
                                cropShape='round'
                                showGrid={false}
                                onCropChange={setCrop}
                                onZoomChange={setZoom}
                                onCropComplete={onCropComplete}
                            />
                        </Box>
                    )}
                    <Box px={3} py={2}>
                        <Typography variant='body2' gutterBottom>Zoom</Typography>
                        <Slider
                            value={zoom}
                            min={1}
                            max={3}
                            step={0.05}
                            onChange={(_, v) => setZoom(v as number)}
                        />
                    </Box>
                    {uploadMutation.isError && (
                        <Alert severity='error' sx={{ mx: 3, mb: 2 }}>
                            <TranslatableText
                                variant='body2'
                                english='Upload failed. Please try again.'
                                bengali='আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।'
                            />
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCropCancel} disabled={uploadMutation.isPending}>
                        <TranslatableText
                            width='100%'
                            variant='body1'
                            english='Cancel'
                            bengali='বাতিল'
                        />
                    </Button>
                    <Button
                        variant='contained'
                        onClick={handleCropConfirm}
                        disabled={uploadMutation.isPending}
                        startIcon={uploadMutation.isPending
                            ? <CircularProgress size={16} color='inherit' />
                            : undefined
                        }
                    >
                        <TranslatableText
                            width='100%'
                            variant='body1'
                            english={uploadMutation.isPending ? 'Uploading…' : 'Apply'}
                            bengali={uploadMutation.isPending ? 'আপলোড হচ্ছে…' : 'প্রয়োগ করুন'}
                        />
                    </Button>
                </DialogActions>
            </Dialog>

            <PageCard>
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={<><strong>Email Verified: </strong>{user.emailVerified ? 'Yes' : 'No'}</>}
                    bengali={<><strong>ইমেইল যাচাই: </strong>{user.emailVerified ? 'হ্যাঁ' : 'না'}</>}
                />
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={<><strong>Account Type: </strong>{user.type === 'admin' ? 'Admin' : 'User'}</>}
                    bengali={<><strong>অ্যাকাউন্টের ধরন: </strong>{user.type === 'admin' ? 'প্রশাসক' : 'ব্যবহারকারী'}</>}
                />
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={
                        <>
                            <strong>Member Since: </strong>{user.createdAt.toLocaleString('en-GB', {
                                year: 'numeric',
                                month: 'short',
                                day: '2-digit',
                            })}
                        </>
                    }
                    bengali={
                        <>
                            <strong>সদস্যতার তারিখ: </strong>{user.createdAt.toLocaleString('bn-BD', {
                                year: 'numeric',
                                month: 'short',
                                day: '2-digit',
                            })}
                        </>
                    }
                />
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={<><strong>Language: </strong>{user.language === 'bengali' ? 'Bengali' : 'English'}</>}
                    bengali={<><strong>ভাষা: </strong>{user.language === 'bengali' ? 'বাংলা' : 'ইংরেজি'}</>}
                />
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english={<><strong>Units: </strong>{user.units === 'meters' ? 'Meters' : 'Feet'}</>}
                    bengali={<><strong>একক: </strong>{user.units === 'meters' ? 'মিটার' : 'ফুট'}</>}
                />

                <Stack width='100%' direction='row' justifyContent='space-between' mt={2}>
                    <Button
                        variant='outlined'
                        startIcon={<CreateIcon />}
                        onClick={() => setEditMode(true)}
                    >
                        <TranslatableText
                            width='100%'
                            variant='body1'
                            english='Settings'
                            bengali='সেটিংস'
                        />
                    </Button>

                    <Button
                        variant='outlined'
                        color='error'
                        startIcon={<LogoutIcon />}
                        onClick={handleLogout}
                    >
                        <TranslatableText
                            width='100%'
                            variant='body1'
                            english='Logout'
                            bengali='লগআউট'
                        />
                    </Button>
                </Stack>
            </PageCard>
        </Stack>
    );
}
