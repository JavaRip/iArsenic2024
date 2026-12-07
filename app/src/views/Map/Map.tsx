'use client';

import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './map.css';
import { CircularProgress, Stack, SxProps, Theme, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import Markers from './components/markers';
import UpaMap from './components/upaMap';
import MapInterface from './components/MapInterface/MapInterface';
import MapViewTracker from './components/MapViewTracker';
import { MAX_DEPTH, MapView, parseMapUrlState, serializeMapUrlState } from './mapUrlState';
import { useRegionTranslations } from '@/hooks/useRegionTranslations';
import useInteractiveMap from './hooks/useInteractiveMap';
import { useWells } from '@/hooks/useWells/useWells';
import { predictionToRiskKey } from '@/utils/predictionToRiskFactor';

type MapProps = {
    containerSx?: SxProps<Theme>;
    hideInterface?: boolean;
    disablePointerEvents?: boolean;
};

export type DateRange = { from: string, to: string }

// Depths in meters; MAX_DEPTH matches the depth slider's upper bound
export type DepthRange = { from: number, to: number }

export type RiskFilter = {
    rare: boolean,
    low: boolean,
    medium: boolean,
    high: boolean,
    severe: boolean,
    unknown: boolean,
}

export default function Map({
    containerSx,
    hideInterface=false,
    disablePointerEvents=false,
}: MapProps) {
    const highlightId = typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('highlight')
        : null;

    // The full map page reads and writes its state to the URL so it can be
    // shared; embedded previews (hideInterface) leave the URL alone
    const syncUrl = !hideInterface;
    const [initial] = useState(() => parseMapUrlState(
        syncUrl && typeof window !== 'undefined' ? window.location.search : ''
    ));
    const {
        data: regionTranslations,
        isLoading: rtLoading,
        error: rtError,
    } = useRegionTranslations()

    const {
        data: interactiveMap,
        isLoading: imLoading,
        error: imError,
    } = useInteractiveMap()

    const { getWells } = useWells();
    const {
        data: wellsPage,
        isLoading: wellsLoading,
        error: wellsError,
    } = getWells()
    const wells = wellsPage?.wells

    const [drinkingOnly, setDrinkingOnly] = useState(initial.drinkingOnly);
    const [geolocatedOnly, setGeolocatedOnly] = useState(initial.geolocatedOnly);
    // Empty date / default depth bounds mean that end of the range is open
    const [dateRange, setDateRange] = useState<DateRange>(initial.dateRange)
    const [depthRange, setDepthRange] = useState<DepthRange>(initial.depthRange)

    const [riskFilter, setRiskFilter] = useState<RiskFilter>(initial.riskFilter)

    // Held in a ref so panning doesn't re-render every marker
    const viewRef = useRef<MapView>(initial.view);

    function writeUrl() {
        if (!syncUrl) return;
        const query = serializeMapUrlState(
            { view: viewRef.current, drinkingOnly, geolocatedOnly, riskFilter, dateRange, depthRange },
            new URLSearchParams(window.location.search),
        );
        // replaceState: no navigation or reload, and no history entry per pan
        // (the map's back button relies on history.back())
        window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
    }

    useEffect(writeUrl, [syncUrl, drinkingOnly, geolocatedOnly, riskFilter, dateRange, depthRange]);

    function handleViewChange(view: MapView) {
        viewRef.current = view;
        writeUrl();
    }

    if (imLoading || rtLoading || wellsLoading) return (
        <Stack
            height={hideInterface ? "100%" : '100vh'}
            width="100%"
            justifyContent="center"
            alignItems="center"
        >
            <CircularProgress />
        </Stack>
    );

    if (
        !wells || !regionTranslations || !interactiveMap ||
        rtError || imError || wellsError
    ) return (
        <Stack
            height={hideInterface ? "100%" : '100vh'}
            width="100%"
            justifyContent="center"
            alignItems="center"
        >
            <Typography>Error loading data for map</Typography>
        </Stack>
    )

    function toDayString(d: Date | string) {
        return (d instanceof Date ? d : new Date(d)).toISOString().split("T")[0];
    }

    const wellDates = wells.map(w => toDayString(w.createdAt)).sort()
    const today = toDayString(new Date())
    const earliestDate = wellDates[0] ?? today
    const latestDate = wellDates[wellDates.length - 1] ?? today

    const predictedWells = (() => {
        let list = wells;

        list = wells.filter(w =>
            w.riskAssesment != null &&
            (w.mouzaGeolocation != null || w.geolocation != null) &&
            w.division != null &&
            w.district != null &&
            w.upazila != null &&
            w.union != null &&
            w.mouza != null &&
            w.staining != null &&
            w.depth != null
        );

        return list
    })()

    const filteredWells = (() => {
        let list = predictedWells

        list = list.filter((w) => {
            const key = predictionToRiskKey(w.riskAssesment);
            const filterRiskLevel = riskFilter[key]

            if (filterRiskLevel) return true
        });

        if (geolocatedOnly) {
            list = list.filter(w => w.geolocation != null);
        }

        if (drinkingOnly) {
            list = list.filter(w => w.wellInUse);
        }

        if (dateRange.from || dateRange.to) {
            const { from, to } = dateRange;
            list = list.filter(w => {
                const day = toDayString(w.createdAt);
                if (from && day < from) return false;
                if (to && day > to) return false;
                return true;
            });
        }

        if (depthRange.from > 0) {
            list = list.filter(w => w.depth != null && w.depth >= depthRange.from);
        }

        if (depthRange.to < MAX_DEPTH) {
            list = list.filter(w => w.depth != null && w.depth <= depthRange.to);
        }

        return list;
    })();

    return (
        <Stack
            direction='column'
            justifyContent='center'
            alignItems='center'
            height='100vh'
            sx={{
                ...containerSx,
            }}
        >
            <MapContainer
                center={[initial.view.lat, initial.view.lng]}
                zoom={initial.view.zoom}
                scrollWheelZoom={!disablePointerEvents}
                dragging={!disablePointerEvents}
                doubleClickZoom={!disablePointerEvents}
                keyboard={!disablePointerEvents}
                zoomControl={false}
                style={{
                    height: '100%',
                    width: '100%',
                    pointerEvents: disablePointerEvents ? 'none' : 'auto',
                }}
            >
                <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    crossOrigin="anonymous"
                />
                <UpaMap
                    interactiveMap={interactiveMap}
                    disablePointerEvents={disablePointerEvents}
                    regionTranslations={regionTranslations}
                />
                {syncUrl && <MapViewTracker onViewChange={handleViewChange} />}
                <Markers
                    wells={filteredWells}
                    regionTranslations={regionTranslations}
                    highlightId={highlightId}
                    disablePointerEvents={disablePointerEvents}
                />
            </MapContainer>

            {!hideInterface && (
                <MapInterface
                    drinkingOnly={drinkingOnly}
                    earliestDate={earliestDate}
                    latestDate={latestDate}
                    setDrinkingOnly={setDrinkingOnly}
                    dateRange={dateRange}
                    setDateRange={setDateRange}
                    depthRange={depthRange}
                    setDepthRange={setDepthRange}
                    riskFilter={riskFilter}
                    setRiskFilter={setRiskFilter}
                    setGeolocatedOnly={setGeolocatedOnly}
                    geolocatedOnly={geolocatedOnly}
                    numWells={filteredWells.length}
                    totalWells={predictedWells.length}
                />
            )}
        </Stack>
    );
}
