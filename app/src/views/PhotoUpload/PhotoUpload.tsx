'use client';

import { Box, Stack, Alert, CircularProgress, ToggleButtonGroup, ToggleButton, Button, Divider } from "@mui/material";
import { useRef, useState } from "react";
import { useParams, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { resizeImage } from "@/utils/resizeImage";
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import TranslatableText from "@/components/TranslatableText";
import { useAuth } from "@/hooks/useAuth/useAuth";
import { useWells } from "@/hooks/useWells/useWells";

import PhotoItem from "@/components/PhotoItem";
import PageCard from "@/components/PageCard";

export default function WellImageUpload(): JSX.Element {
    const params = useParams<{ id: string }>();
    const wellId = params?.id;
    const router = useRouter();

    const auth = useAuth();
    const { data: token } = auth.getAccessToken;
    const queryClient = useQueryClient();

    const { getImages, deleteImage } = useWells();
    const { data: imageUrls = [], isLoading: loadingImages } = getImages(wellId);
    const deleteMutation = deleteImage();

    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [captureMode, setCaptureMode] = useState<'camera' | 'files'>('files');
    const fileInputRef = useRef<HTMLInputElement>(null);

    function handleModeChange(_: React.MouseEvent, newMode: 'camera' | 'files' | null) {
        if (!newMode) return;
        setCaptureMode(newMode);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }

    async function onImageDelete(path: string) {
        if (!wellId) return;
        await deleteMutation.mutateAsync({ wellId, path });
    }

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile || !wellId) return;

        const preview = URL.createObjectURL(selectedFile);
        setError(null);
        setUploading(true);

        try {
            let resizedBlob: Blob;
            try {
                resizedBlob = await resizeImage(selectedFile);
            } catch {
                setError('Failed to process image');
                return;
            }

            const headers: HeadersInit = { 'Authorization': `Bearer ${token?.id || ''}` };
            const contentType = resizedBlob.type;

            const uploadUrlRes = await fetch(`/api/v1/self/well/${wellId}/upload-url`, {
                method: 'POST',
                headers: { ...headers, 'Content-Type': 'application/json' },
                body: JSON.stringify({ contentType }),
            });
            if (!uploadUrlRes.ok) throw new Error(await uploadUrlRes.text());

            const { url, path } = await uploadUrlRes.json();

            const uploadRes = await fetch(url, {
                method: 'PUT',
                headers: { 'Content-Type': contentType },
                body: resizedBlob,
            });
            if (!uploadRes.ok) throw new Error('Failed to upload image');

            const confirmRes = await fetch(`/api/v1/self/well/${wellId}/confirm-upload`, {
                method: 'POST',
                headers: { ...headers, 'Content-Type': 'application/json' },
                body: JSON.stringify({ path }),
            });
            if (!confirmRes.ok) throw new Error(await confirmRes.text());

            queryClient.invalidateQueries({ queryKey: ['well-images', wellId] });

        } catch (err: any) {
            setError(`Upload failed: ${err.message || err}`);
        } finally {
            URL.revokeObjectURL(preview);
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    }

    const atMax = imageUrls.length >= 5;
    const hasPhotos = imageUrls.length > 0;

    return (
        <>
            <TranslatableText
                variant='h4'
                textAlign='center'
                marginBottom='1rem'
                english='Add Photos'
                bengali='ছবি যোগ করুন'
            />

            <Box sx={{ position: 'relative', width: '100%' }}>
            {uploading && (
                <Box sx={{
                    position: 'absolute', inset: 0, zIndex: 1,
                    bgcolor: 'rgba(255,255,255,0.7)',
                    borderRadius: 2,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <CircularProgress size={40} />
                </Box>
            )}
            <PageCard gap='0' sx={{ mx: 0 }}>
                <Stack alignItems='center' mb={2}>
                    <ToggleButtonGroup
                        value={captureMode}
                        exclusive
                        onChange={handleModeChange}
                        sx={{
                            bgcolor: 'action.hover',
                            borderRadius: 2,
                            p: 0.5,
                            gap: 0.5,
                            '& .MuiToggleButton-root': {
                                border: 'none',
                                borderRadius: '6px !important',
                                px: 2,
                                py: 0.75,
                                textTransform: 'none',
                                color: 'text.secondary',
                                '&.Mui-selected': {
                                    bgcolor: 'background.paper',
                                    color: 'text.primary',
                                    boxShadow: 1,
                                    '&:hover': { bgcolor: 'background.paper' },
                                },
                                '&:hover': { bgcolor: 'action.selected' },
                            },
                        }}
                    >
                        <ToggleButton value='files' disableRipple>
                            <FolderOpenIcon fontSize='small' sx={{ mr: 0.75 }} />
                            <TranslatableText variant='body2' english='Files' bengali='ফাইল' />
                        </ToggleButton>
                        <ToggleButton value='camera' disableRipple>
                            <CameraAltIcon fontSize='small' sx={{ mr: 0.75 }} />
                            <TranslatableText variant='body2' english='Camera' bengali='ক্যামেরা' />
                        </ToggleButton>
                    </ToggleButtonGroup>
                </Stack>

                <input
                    key={captureMode}
                    type='file'
                    accept='image/*'
                    capture={captureMode === 'camera' ? 'environment' : undefined}
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    id='image-upload'
                />

                {!atMax && (
                    <Box
                        component='label'
                        htmlFor='image-upload'
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 1,
                            width: '100%',
                            py: 4,
                            border: '2px dashed',
                            borderColor: 'divider',
                            borderRadius: 3,
                            cursor: uploading ? 'default' : 'pointer',
                            pointerEvents: uploading ? 'none' : 'auto',
                            transition: 'border-color 0.15s, background-color 0.15s',
                            '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                            mb: (hasPhotos || uploading) ? 2 : 0,
                        }}
                    >
                        <AddPhotoAlternateIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
                        <TranslatableText
                            variant='button'
                            color='primary'
                            english={captureMode === 'camera' ? 'Take Photo' : 'Select Image'}
                            bengali={captureMode === 'camera' ? 'ছবি তুলুন' : 'ছবি নির্বাচন করুন'}
                        />
                        <TranslatableText
                            variant='body2'
                            color='text.secondary'
                            english={captureMode === 'camera' ? 'Tap to take a photo' : 'Tap to select a photo'}
                            bengali={captureMode === 'camera' ? 'ছবি তুলতে ট্যাপ করুন' : 'ছবি নির্বাচন করতে ট্যাপ করুন'}
                        />
                        <TranslatableText
                            variant='caption'
                            color='text.disabled'
                            english={`${5 - imageUrls.length} of 5 slots remaining`}
                            bengali={`৫টির মধ্যে ${5 - imageUrls.length}টি বাকি`}
                        />
                    </Box>
                )}

                {atMax && (
                    <Alert severity='info' sx={{ mb: 2 }}>
                        <TranslatableText
                            variant='body2'
                            english='Maximum of 5 photos reached.'
                            bengali='সর্বোচ্চ ৫টি ছবি আপলোড হয়েছে।'
                        />
                    </Alert>
                )}

                {error && (
                    <Alert severity='error' onClose={() => setError(null)} sx={{ mb: 2 }}>
                        <TranslatableText variant='body2' english={error} bengali={error} />
                    </Alert>
                )}

                {(loadingImages || hasPhotos || uploading) && (
                    <>
                        <Divider sx={{ mb: 2 }} />
                        {loadingImages ? (
                            <Stack alignItems='center' py={2}>
                                <CircularProgress size={28} />
                            </Stack>
                        ) : (
                            <Box display='flex' flexWrap='wrap' gap={1.5} justifyContent='center'>
                                {imageUrls.map((url, i) => (
                                    <PhotoItem key={url} url={url} index={i} onDelete={onImageDelete} />
                                ))}
                            </Box>
                        )}
                    </>
                )}
            </PageCard>
            </Box>

            <Button
                sx={{ width: '90%', height: '4rem' }}
                variant='contained'
                disabled={uploading}
                onClick={() => router.push(`/well/${wellId}/review`)}
            >
                <TranslatableText
                    english={hasPhotos ? 'Continue' : 'Skip for now'}
                    bengali={hasPhotos ? 'পরবর্তী ধাপ' : 'এখন এড়িয়ে যান'}
                />
            </Button>
        </>
    );
}
