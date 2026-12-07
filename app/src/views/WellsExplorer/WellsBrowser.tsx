'use client';

import { useState } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import ViewListIcon from '@mui/icons-material/ViewList';
import MapIcon from '@mui/icons-material/Map';
import dynamic from 'next/dynamic';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import WellCard from './WellCard';
import { useDropdownData } from '@/hooks/useDropdownData';
import Filter from './Filter';
import TranslatableText from '@/components/TranslatableText';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { FiltersType, RISK_LEVELS } from './FiltersType';
import getWellsFn, { WellsPage } from '@/hooks/useWells/getWells';

const PAGE_SIZE = 10;

// Leaflet touches `window` at import time, so the map can't be server-rendered
const WellsMap = dynamic(() => import('./WellsMap'), { ssr: false });

type View = 'list' | 'map';

function filtersFromParams(sp: URLSearchParams): FiltersType {
    return {
        wellInUse:  sp.get('wellInUse')  === 'true',
        flooding:   (sp.get('flooding')  ?? 'any') as FiltersType['flooding'],
        staining:   (sp.get('staining')  ?? 'any') as FiltersType['staining'],
        geolocated: sp.get('geolocated') === 'true',
        hasImages:  sp.get('hasImages')  === 'true',
        complete:   sp.get('complete')   === 'true',
        ownWells:   sp.get('ownWells')   === 'true',
        guestWells: (sp.get('guestWells') ?? 'any') as FiltersType['guestWells'],
        riskLevels: sp.has('risk')
            ? RISK_LEVELS.filter(l => sp.get('risk')!.split(',').includes(l))
            : [...RISK_LEVELS],
        aboveDepth: Number(sp.get('aboveDepth') ?? 0),
        belowDepth: Number(sp.get('belowDepth') ?? 500),
        afterDate:  sp.get('afterDate')  ?? '',
        beforeDate: sp.get('beforeDate') ?? '',
        region: {
            division: sp.get('division') ?? '',
            district: sp.get('district') ?? '',
            upazila:  sp.get('upazila')  ?? '',
            union:    sp.get('union')    ?? '',
            mouza:    sp.get('mouza')    ?? '',
        },
    };
}

interface Props {
    // Limit the list (and its totals) to wells uploaded by this user
    uploaderId?: string
    // Offer a map of the filtered wells alongside the paged list
    showMapView?: boolean
}

// Filter panel, well count, paginated well list; state lives in the URL
export default function WellsBrowser({ uploaderId, showMapView = false }: Props): JSX.Element {
    const router   = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const filters = filtersFromParams(searchParams);
    const page    = Number(searchParams.get('page') ?? 1);
    const view: View = showMapView && searchParams.get('view') === 'map' ? 'map' : 'list';

    function navigate(newFilters: FiltersType, newPage: number, scroll: boolean, newView: View = view) {
        const params = new URLSearchParams();

        if (newFilters.wellInUse)            params.set('wellInUse',  'true');
        if (newFilters.flooding !== 'any')   params.set('flooding',   newFilters.flooding);
        if (newFilters.staining !== 'any')   params.set('staining',   newFilters.staining);
        if (newFilters.geolocated)           params.set('geolocated', 'true');
        if (newFilters.hasImages)            params.set('hasImages',  'true');
        if (newFilters.complete)             params.set('complete',   'true');
        if (newFilters.ownWells)             params.set('ownWells',   'true');
        if (newFilters.guestWells !== 'any') params.set('guestWells', newFilters.guestWells);
        if (newFilters.riskLevels.length < RISK_LEVELS.length) params.set('risk', newFilters.riskLevels.join(','));
        if (newFilters.aboveDepth > 0)       params.set('aboveDepth', String(newFilters.aboveDepth));
        if (newFilters.belowDepth < 500)     params.set('belowDepth', String(newFilters.belowDepth));
        if (newFilters.afterDate)            params.set('afterDate',  newFilters.afterDate);
        if (newFilters.beforeDate)           params.set('beforeDate', newFilters.beforeDate);
        if (newFilters.region.division)      params.set('division',   newFilters.region.division);
        if (newFilters.region.district)      params.set('district',   newFilters.region.district);
        if (newFilters.region.upazila)       params.set('upazila',    newFilters.region.upazila);
        if (newFilters.region.union)         params.set('union',      newFilters.region.union);
        if (newFilters.region.mouza)         params.set('mouza',      newFilters.region.mouza);
        if (newPage > 1)                     params.set('page',       String(newPage));
        if (newView === 'map')               params.set('view',       'map');

        router.replace(`${pathname}?${params.toString()}`, { scroll });
    }

    const [filterOpen, setFilterOpen] = useState(false);

    // Stay in place while adjusting filters; on page change close the
    // filters and jump to the top so the new page's wells are in view
    const setFilters = (f: FiltersType) => navigate(f, 1, false);
    const setPage    = (p: number) => {
        setFilterOpen(false);
        navigate(filters, p, true);
    };

    const auth = useAuth();
    const { data: token, isLoading: tokenLoading, isError: isTokenError, error: tokenError } = auth.getAccessToken;

    const { data: result, isLoading: wellsLoading, isFetching: wellsFetching, isError: isWellsError, error: wellsError } = useQuery<WellsPage>({
        queryKey: ['wells', uploaderId ?? 'all', searchParams.toString()],
        queryFn:  () => getWellsFn(token, filters, page, PAGE_SIZE, uploaderId),
        enabled:  !tokenLoading,
        refetchOnWindowFocus: false,
        placeholderData: (prev) => prev,
    });

    const { data: dropdownData, isLoading: isDropdownLoading, isError: isDropdownError, error: dropdownError } = useDropdownData();

    if (isDropdownLoading || (wellsLoading && !result) || tokenLoading) {
        return (
            <Stack direction="column" alignContent="center" justifyContent="center">
                <CircularProgress />
            </Stack>
        );
    }

    if (isDropdownError || isWellsError || isTokenError) {
        console.error(wellsError, dropdownError, tokenError);
        if (tokenError) {
            return (
                <Stack>
                    <TranslatableText english='Please login to view this page' bengali='এই পৃষ্ঠা দেখতে অনুগ্রহ করে লগইন করুন' />
                </Stack>
            );
        }
        return <Stack><Typography>Error loading page data</Typography></Stack>;
    }

    const wells      = result?.wells      ?? [];
    const total      = result?.total      ?? 0;
    const grandTotal = result?.grandTotal ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    return (
        <>
            {token && dropdownData && (
                <Filter
                    minDate={result?.minDate ?? ''}
                    maxDate={result?.maxDate ?? ''}
                    dropdownData={dropdownData}
                    filters={filters}
                    setFilters={setFilters}
                    filterOpen={filterOpen}
                    setFilterOpen={setFilterOpen}
                    hideOwnershipFilters={uploaderId != null}
                />
            )}

            <Stack direction="row" alignItems="center" justifyContent='space-between' flexWrap='wrap' gap={1} width='100%' mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <TranslatableText
                        variant='h5'
                        english={`Selected ${total} / ${grandTotal} wells`}
                        bengali={`${grandTotal.toLocaleString('bn-BD')} কূপের মধ্যে ${total.toLocaleString('bn-BD')}টি নির্বাচিত`}
                    />
                    {wellsFetching && <CircularProgress size={18} />}
                </Stack>

                {showMapView && (
                    <ToggleButtonGroup
                        size='small'
                        exclusive
                        value={view}
                        // Same filters either way; switching view only resets the page
                        onChange={(_, newView: View | null) => newView && navigate(filters, 1, false, newView)}
                    >
                        <ToggleButton value='list' aria-label='List view'>
                            <ViewListIcon fontSize='small' sx={{ mr: 0.5 }} />
                            <TranslatableText variant='body2' english='List' bengali='তালিকা' />
                        </ToggleButton>
                        <ToggleButton value='map' aria-label='Map view'>
                            <MapIcon fontSize='small' sx={{ mr: 0.5 }} />
                            <TranslatableText variant='body2' english='Map' bengali='মানচিত্র' />
                        </ToggleButton>
                    </ToggleButtonGroup>
                )}
            </Stack>

            {view === 'map' && <WellsMap filters={filters} uploaderId={uploaderId} />}

            {view === 'list' && (<>
                <Box sx={{ margin: '0 1rem 1rem 1rem', padding: '1rem', width: '100%', opacity: wellsFetching ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                    {wells.length === 0 ? (
                        <TranslatableText variant='body1' english='No wells found' bengali='কোনো কূপ পাওয়া যায়নি' />
                    ) : (
                        wells.map(w => <WellCard key={w.id} well={w} />)
                    )}
                </Box>

                <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="center" sx={{ my: 2 }} width='100%'>
                    <Button variant="outlined" disabled={page === 1} onClick={() => setPage(Math.max(1, page - 1))}>
                        <TranslatableText variant='body2' english='Previous' bengali='পূর্ববর্তী' />
                    </Button>
                    <TranslatableText
                        variant='body1'
                        english={`Page ${page} of ${totalPages}`}
                        bengali={`পৃষ্ঠা ${page.toLocaleString('bn-BD')} / ${totalPages.toLocaleString('bn-BD')}`}
                    />
                    <Button variant="outlined" disabled={page >= totalPages} onClick={() => setPage(Math.min(totalPages, page + 1))}>
                        <TranslatableText variant='body2' english='Next' bengali='পরবর্তী' />
                    </Button>
                </Stack>
            </>)}
        </>
    );
}
