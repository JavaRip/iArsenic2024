'use client';

import { useEffect, useState } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    Collapse,
    IconButton,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
    Tooltip,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useUsers } from '@/hooks/useUsers/useUsers';
import { useUserSummaries } from '@/hooks/useUserSummaries/useUserSummaries';
import { UserSummaryQuery } from '@/hooks/useUserSummaries/getUserSummaries';
import { DEFAULT_USER_SUMMARY_SORT, USER_SUMMARY_SORTS, UserSummarySort } from '@/models';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';
import ShareSelectionButton from '@/components/ShareSelectionButton';
import UserCard from './UserCard';

const PAGE_SIZE = 10;

// Wait for a pause in typing before searching
const SEARCH_DEBOUNCE_MS = 400;

const SORT_LABELS: Record<UserSummarySort, { english: string, bengali: string }> = {
    joined:      { english: 'Date joined',  bengali: 'যোগদানের তারিখ' },
    wells:       { english: 'Wells',        bengali: 'কূপ' },
    actionItems: { english: 'Action items', bengali: 'কার্যক্রম' },
};

// Newest / highest first
const DEFAULT_ORDER: Record<UserSummarySort, 'asc' | 'desc'> = {
    joined:      'desc',
    wells:       'desc',
    actionItems: 'desc',
};

function queryFromParams(sp: URLSearchParams): UserSummaryQuery {
    const type = sp.get('type');
    const verified = sp.get('verified');
    const sortParam = sp.get('sort') as UserSummarySort | null;
    const sort = sortParam && USER_SUMMARY_SORTS.includes(sortParam) ? sortParam : DEFAULT_USER_SUMMARY_SORT;
    const order = sp.get('order');

    return {
        search:   sp.get('search') ?? '',
        type:     type === 'admin' || type === 'user' ? type : 'any',
        verified: verified === 'yes' || verified === 'no' ? verified : 'any',
        sort,
        order:    order === 'asc' || order === 'desc' ? order : DEFAULT_ORDER[sort],
    };
}

export default function AllUsers(): JSX.Element {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const query = queryFromParams(searchParams);
    const page = Number(searchParams.get('page') ?? 1) || 1;

    function navigate(newQuery: UserSummaryQuery, newPage: number, scroll: boolean) {
        const params = new URLSearchParams();

        if (newQuery.search)                            params.set('search',   newQuery.search);
        if (newQuery.type !== 'any')                    params.set('type',     newQuery.type);
        if (newQuery.verified !== 'any')                params.set('verified', newQuery.verified);
        if (newQuery.sort !== DEFAULT_USER_SUMMARY_SORT) params.set('sort',    newQuery.sort);
        if (newQuery.order !== DEFAULT_ORDER[newQuery.sort]) params.set('order', newQuery.order);
        if (newPage > 1)                                params.set('page',     String(newPage));

        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll });
    }

    const [filterOpen, setFilterOpen] = useState(false);

    // Stay in place while adjusting filters; on page change close the
    // filters and jump to the top so the new page's users are in view
    const setQuery = (q: UserSummaryQuery) => navigate(q, 1, false);
    const setPage = (p: number) => {
        setFilterOpen(false);
        navigate(query, p, true);
    };

    // What's typed, applied to the URL once typing pauses
    const [searchInput, setSearchInput] = useState(query.search);

    useEffect(() => {
        const trimmed = searchInput.trim();
        if (trimmed === query.search) return;

        const timer = setTimeout(() => setQuery({ ...query, search: trimmed }), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput, query.search]);

    const auth = useAuth();
    const { data: token, isLoading: tokenLoading } = auth.getAccessToken;

    const { getUser } = useUsers();
    const { data: currentUser, isLoading: currentUserLoading } = getUser(token?.userId);

    const { data, isLoading, isFetching, isError } = useUserSummaries(query, page, PAGE_SIZE);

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

    const total = data?.total ?? 0;
    const grandTotal = data?.grandTotal ?? 0;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    return (
        <>
            <TranslatableText
                width='100%'
                textAlign='center'
                variant='h4'
                english='All Users'
                bengali='সকল ব্যবহারকারী'
            />

            <PageCard>
                <Stack direction='row' justifyContent='space-between' alignItems='center' width='100%'>
                    <Stack
                        direction='row'
                        alignItems='center'
                        onClick={() => setFilterOpen(!filterOpen)}
                        sx={{ cursor: 'pointer' }}
                    >
                        <IconButton>
                            <FilterListIcon />
                        </IconButton>
                        <TranslatableText variant='h6' english='Filters' bengali='ফিল্টারসমূহ' />
                    </Stack>

                    <ShareSelectionButton />
                </Stack>

                <Collapse in={filterOpen} sx={{ width: '100%' }}>
                    <Stack spacing={2} pt={1}>
                        <TextField
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                            fullWidth
                            label={
                                <TranslatableText
                                    variant='body1'
                                    english='Name or email'
                                    bengali='নাম বা ইমেইল'
                                />
                            }
                            slotProps={{
                                input: {
                                    endAdornment: (
                                        <InputAdornment position='end'>
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <TextField
                            select
                            value={query.type}
                            onChange={e => setQuery({ ...query, type: e.target.value as UserSummaryQuery['type'] })}
                            fullWidth
                            label={<TranslatableText variant='body1' english='Account Type' bengali='অ্যাকাউন্টের ধরন' />}
                        >
                            <MenuItem value='any'>
                                <TranslatableText variant='body1' english='Any' bengali='যেকোনো' />
                            </MenuItem>
                            <MenuItem value='admin'>
                                <TranslatableText variant='body1' english='Admin' bengali='প্রশাসক' />
                            </MenuItem>
                            <MenuItem value='user'>
                                <TranslatableText variant='body1' english='User' bengali='ব্যবহারকারী' />
                            </MenuItem>
                        </TextField>

                        <TextField
                            select
                            value={query.verified}
                            onChange={e => setQuery({ ...query, verified: e.target.value as UserSummaryQuery['verified'] })}
                            fullWidth
                            label={<TranslatableText variant='body1' english='Email Verified' bengali='ইমেইল যাচাই' />}
                        >
                            <MenuItem value='any'>
                                <TranslatableText variant='body1' english='Any' bengali='যেকোনো' />
                            </MenuItem>
                            <MenuItem value='yes'>
                                <TranslatableText variant='body1' english='Yes' bengali='হ্যাঁ' />
                            </MenuItem>
                            <MenuItem value='no'>
                                <TranslatableText variant='body1' english='No' bengali='না' />
                            </MenuItem>
                        </TextField>
                    </Stack>
                </Collapse>

                {/* Always visible, below the collapsible filters */}
                <Stack direction='row' alignItems='center' gap={0.5} width='100%'>
                    <TextField
                        select
                        value={query.sort}
                        onChange={e => {
                            const sort = e.target.value as UserSummarySort;
                            setQuery({ ...query, sort, order: DEFAULT_ORDER[sort] });
                        }}
                        label={<TranslatableText variant='body1' english='Sort by' bengali='সাজান' />}
                        fullWidth
                    >
                        {USER_SUMMARY_SORTS.map(sort => (
                            <MenuItem key={sort} value={sort}>
                                <TranslatableText
                                    variant='body1'
                                    english={SORT_LABELS[sort].english}
                                    bengali={SORT_LABELS[sort].bengali}
                                />
                            </MenuItem>
                        ))}
                    </TextField>

                    <Tooltip title={query.order === 'asc' ? 'Ascending' : 'Descending'}>
                        <IconButton
                            aria-label='Toggle sort order'
                            onClick={() => setQuery({ ...query, order: query.order === 'asc' ? 'desc' : 'asc' })}
                        >
                            {query.order === 'asc' ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />}
                        </IconButton>
                    </Tooltip>
                </Stack>
            </PageCard>

            <Stack direction='row' alignItems='center' spacing={1}>
                <TranslatableText
                    variant='h5'
                    english={`Selected ${total} / ${grandTotal} users`}
                    bengali={`${grandTotal.toLocaleString('bn-BD')} ব্যবহারকারীর মধ্যে ${total.toLocaleString('bn-BD')} জন নির্বাচিত`}
                />
                {isFetching && <CircularProgress size={18} />}
            </Stack>

            {isLoading && !data ? (
                <Stack alignItems='center' mt={4}>
                    <CircularProgress />
                </Stack>
            ) : isError || !data ? (
                <Box width='100%' textAlign='center' mt={4}>
                    <TranslatableText
                        width='100%'
                        variant='body1'
                        english='Failed to load users. Please try again.'
                        bengali='ব্যবহারকারীদের লোড করা যায়নি। আবার চেষ্টা করুন।'
                    />
                </Box>
            ) : (
                <>
                    <Box sx={{ width: '100%', opacity: isFetching ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                        {data.userSummaries.length === 0 ? (
                            <TranslatableText variant='body1' english='No users found' bengali='কোনো ব্যবহারকারী পাওয়া যায়নি' />
                        ) : (
                            data.userSummaries.map(u => <UserCard key={u.id} user={u} />)
                        )}
                    </Box>

                    <Stack direction='row' spacing={2} justifyContent='space-between' alignItems='center' sx={{ my: 2 }} width='100%'>
                        <Button variant='outlined' disabled={page === 1} onClick={() => setPage(Math.max(1, page - 1))}>
                            <TranslatableText variant='body2' english='Previous' bengali='পূর্ববর্তী' />
                        </Button>
                        <TranslatableText
                            variant='body1'
                            english={`Page ${page} of ${totalPages}`}
                            bengali={`পৃষ্ঠা ${page.toLocaleString('bn-BD')} / ${totalPages.toLocaleString('bn-BD')}`}
                        />
                        <Button variant='outlined' disabled={page >= totalPages} onClick={() => setPage(Math.min(totalPages, page + 1))}>
                            <TranslatableText variant='body2' english='Next' bengali='পরবর্তী' />
                        </Button>
                    </Stack>
                </>
            )}
        </>
    );
}
