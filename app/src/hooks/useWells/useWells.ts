'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { Well } from '@/models';
import { RISK_LEVELS } from '@/views/WellsExplorer/FiltersType';
import getWellFn from './getWell'
import getWellsFn from './getWells'
import getMyWellsFn from './getMyWells'
import createWellFn from './createWell'
import updateWellFn from './updateWell'
import getImagesFn from './getImages'
import getNearbyWellsFn from './getMouzaWells'
import addImageFn from './addImage'
import deleteImageFn from './deleteImage'

export function useWells() {
    const auth = useAuth();
    const { data: token } = auth.getAccessToken
    const queryClient = useQueryClient();

    const addImage = (
        fileInputRef: React.RefObject<HTMLInputElement>,
        setFile: React.Dispatch<React.SetStateAction<File | null>>,
    ) => {
        return useMutation({
            mutationFn: ({
                wellId,
                file,
            }: {
                wellId: string,
                file: File,
            }) => {
                return addImageFn(
                    token,
                    wellId,
                    file,
                )
            },
            onSuccess: (urls, { wellId }) => {
                setFile(null);

                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }

                queryClient.setQueryData(
                    ['well-images', wellId],
                    urls
                )
            },
            onSettled: (_urls, _error, { wellId }) => {
                queryClient.invalidateQueries({
                    queryKey: ['well', wellId],
                })
            },
        });
    }

    const deleteImage = () => {
        return useMutation({
            mutationFn: ({
                wellId,
                path,
            }: {
                wellId: string,
                path: string,
            }) => {
                return deleteImageFn(
                    token,
                    wellId,
                    path,
                )
            },
            onSettled: (_, _error, { wellId }) => {
                queryClient.invalidateQueries({
                    queryKey: ['well-images', wellId],
                })

                queryClient.invalidateQueries({
                    queryKey: ['well', wellId],
                })
            },
        });
    }

    const getNearbyWells = (lat?: number, lng?: number, radiusM = 20) => {
        return useQuery<Well[]>({
            queryKey: ['wells', 'nearby', lat, lng, radiusM],
            enabled: lat != null && lng != null,
            staleTime: 1000 * 60 * 5,
            queryFn: () => getNearbyWellsFn(lat!, lng!, radiusM),
        });
    };

    const getImages = (wellId?: string) => {
        return useQuery<string[]>({
            queryKey: ['well-images', wellId],
            enabled: !!wellId,
            queryFn: () => getImagesFn(token, wellId!),
            staleTime: 1000 * 60 * 30,
        })
    }

    const getWell = (wellId?: string) => {
        return useQuery<Well>({
            queryKey: ['well', wellId],
            enabled: !!wellId,
            queryFn: () => getWellFn(token, wellId!),
        });
    };

    const getMyWells = () => {
        return useQuery<Well[]>({
            queryKey: ['my-wells'],
            enabled: !!token,
            queryFn: () => getMyWellsFn(token),
        });
    };

    const getWells = () => {
        return useQuery({
            queryKey: ['wells'],
            queryFn: () => getWellsFn(token, {
                wellInUse: false, flooding: 'any', staining: 'any', geolocated: false,
                hasImages: false, complete: false, aboveDepth: 0, belowDepth: 500,
                ownWells: false, guestWells: 'any', riskLevels: [...RISK_LEVELS], afterDate: '', beforeDate: '',
                region: { division: '', district: '', upazila: '', union: '', mouza: '' },
            }, 1, 99999),
        });
    };

    const updateWell = () => {
        return useMutation({
            mutationFn: ({
                data,
                wellId,
            }: {
                data: Partial<Well>,
                wellId: string,
            }) => {
                return updateWellFn(
                    token,
                    wellId,
                    data,
                )
            },
            onMutate: async ({ wellId, data }) => {
                await queryClient.cancelQueries({ queryKey: ['well', wellId] });

                const previousWell = queryClient.getQueryData<Well>([
                    'well',
                    wellId,
                ])

                queryClient.setQueryData<Well>(
                    ['well', wellId],
                    (old) => old ? { ...old, ...data } : old,
                )

                return { previousWell }
            },
            onError: (_err, { wellId }, context) => {
                if (context?.previousWell) {
                    queryClient.setQueryData(
                        ['well', wellId],
                        context.previousWell
                    );
                }
            },
            onSettled: (updatedWell, _error, { wellId }) => {
                queryClient.setQueryData(['well', wellId], updatedWell)
                queryClient.setQueryData<{ wells: Well[] }>(['wells'], (old) => {
                    if (!updatedWell || !old) return old;
                    return {
                        ...old,
                        wells: old.wells.map((w) => w.id === updatedWell.id ? updatedWell : w),
                    };
                });
            },
        });
    };

    const createWell = () => {
        return useMutation({
            mutationFn: (data?: Partial<Well>) => {
                return createWellFn(token, data)
            },
            onSuccess: () => {
                queryClient.invalidateQueries({ queryKey: ['wells'] });
            },
        });
    };

    return {
        addImage,
        deleteImage,
        getImages,
        getMyWells,
        getNearbyWells,
        getWell,
        getWells,
        updateWell,
        createWell,
    };
}
