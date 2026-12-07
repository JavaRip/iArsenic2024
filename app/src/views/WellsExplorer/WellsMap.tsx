'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { latLngBounds, LatLngExpression } from 'leaflet';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useRegionTranslations } from '@/hooks/useRegionTranslations';
import getWellsFn from '@/hooks/useWells/getWells';
import { FiltersType } from './FiltersType';
import Markers from '@/views/Map/components/markers';
import { Well } from '@/models';

// Centre of Bangladesh, as on the main map
const DEFAULT_CENTER: LatLngExpression = [23.8041, 90.4152];

// Large enough to fetch every matching well; the map shows them all at once
const ALL_WELLS = 99999;

function position(w: Well): LatLngExpression {
    return (w.geolocation ?? w.mouzaGeolocation) as LatLngExpression;
}

// Marker popups read every region level, so only plot wells that have
// a location and a complete region
function isPlottable(w: Well): boolean {
    return (w.geolocation != null || w.mouzaGeolocation != null) &&
        !!w.division && !!w.district && !!w.upazila && !!w.union && !!w.mouza;
}

// Zooms to fit the wells whenever the filters change which wells are shown.
// Keyed on the ids, not the array, so re-renders don't undo the user's panning
function FitToWells({ wells }: { wells: Well[] }) {
    const map = useMap();
    const wellIds = wells.map(w => w.id).join(',');

    useEffect(() => {
        if (wells.length === 0) return;
        map.fitBounds(latLngBounds(wells.map(position)), { padding: [32, 32], maxZoom: 12 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, wellIds]);

    return null;
}

interface Props {
    filters: FiltersType
    // Limit to wells uploaded by this user, as in WellsBrowser
    uploaderId?: string
}

// Every well matching the filters on a map (the list view pages them instead)
export default function WellsMap({ filters, uploaderId }: Props): JSX.Element {
    const { data: token, isLoading: tokenLoading } = useAuth().getAccessToken;
    const { data: regionTranslations, isLoading: rtLoading, isError: rtError } = useRegionTranslations();

    const { data, isLoading, isError } = useQuery({
        queryKey: ['wells-map', uploaderId ?? 'all', filters],
        queryFn: () => getWellsFn(token, filters, 1, ALL_WELLS, uploaderId),
        enabled: !tokenLoading,
        refetchOnWindowFocus: false,
        placeholderData: (prev) => prev,
    });

    if (isLoading || rtLoading || tokenLoading) {
        return (
            <Stack alignItems='center' mt={2}>
                <CircularProgress />
            </Stack>
        );
    }

    if (isError || rtError || !data || !regionTranslations) {
        return <Stack><Typography>Error loading map</Typography></Stack>;
    }

    const plottable = data.wells.filter(isPlottable);

    return (
        <PageCard>
            <TranslatableText
                variant='body2'
                color='text.secondary'
                width='100%'
                english={`${plottable.length} of ${data.total} selected wells have a location to show`}
                bengali={`${data.total.toLocaleString('bn-BD')}টি নির্বাচিত কূপের মধ্যে ${plottable.length.toLocaleString('bn-BD')}টির অবস্থান দেখানো যাবে`}
            />

            <Box
                sx={{
                    height: 450,
                    width: '100%',
                    // Same popup text rules as the main map's map.css, scoped
                    // here because that file also forces the map full-screen
                    '& .leaflet-popup-content p': { margin: 0, fontSize: '0.8rem' },
                }}
            >
                <MapContainer
                    center={DEFAULT_CENTER}
                    zoom={7}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; OpenStreetMap contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        crossOrigin="anonymous"
                    />
                    <Markers
                        wells={plottable}
                        regionTranslations={regionTranslations}
                        highlightId={null}
                        disablePointerEvents={false}
                        compact
                    />
                    <FitToWells wells={plottable} />
                </MapContainer>
            </Box>
        </PageCard>
    );
}
