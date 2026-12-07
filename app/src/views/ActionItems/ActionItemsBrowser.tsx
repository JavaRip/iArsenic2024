'use client';

import { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Checkbox,
    CircularProgress,
    FormControlLabel,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useActionItems } from '@/hooks/useActionItems/useActionItems';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';
import ActionLogItemCard from '@/views/WellActionLog/ActionLogItemCard';

const PAGE_SIZE = 10;

// Wait for a pause in typing before searching
const SEARCH_DEBOUNCE_MS = 400;

interface Props {
    // Limit to one user's action items; omit for every user's (admin only)
    userId?: string
}

// Filter box, count and paginated action item list; filters live in the URL
export default function ActionItemsBrowser({ userId }: Props): JSX.Element {
    const [page, setPage] = useState(1);

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Filters live in the URL so shared links match
    const includeDataEvents = searchParams.get('dataEvents') === 'true';
    const search = searchParams.get('search') ?? '';

    // What's typed, applied to the URL once typing pauses
    const [searchInput, setSearchInput] = useState(search);

    function updateParams(changes: Record<string, string | null>) {
        const next = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
        }
        setPage(1);
        router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    }

    useEffect(() => {
        const trimmed = searchInput.trim();
        if (trimmed === search) return;

        const timer = setTimeout(() => updateParams({ search: trimmed || null }), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchInput, search]);

    // Both called every render (rules of hooks); only the relevant one fetches
    const { getUserActionItems, getAllActionItems } = useActionItems();
    const userQuery = getUserActionItems(userId ?? '', page, PAGE_SIZE, includeDataEvents, search);
    const allQuery = getAllActionItems(page, PAGE_SIZE, includeDataEvents, search, !userId);
    const { data, isLoading, isFetching, isError, error } = userId ? userQuery : allQuery;

    function changePage(newPage: number) {
        setPage(newPage);
        window.scrollTo({ top: 0 });
    }

    const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

    if (isError) console.error(error);

    return (
        <>
            {/* Small enough to always show, unlike the collapsible wells filters */}
            <PageCard>
                <Stack spacing={2} width='100%'>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={includeDataEvents}
                                onChange={e => updateParams({ dataEvents: e.target.checked ? 'true' : null })}
                            />
                        }
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Include data events'
                                bengali='ডেটা ইভেন্ট অন্তর্ভুক্ত করুন'
                            />
                        }
                    />

                    <TextField
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                        fullWidth
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Filter by text'
                                bengali='লেখা দিয়ে ফিল্টার করুন'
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
                </Stack>
            </PageCard>

            {isLoading && !data ? (
                <Stack alignItems='center' mt={2}>
                    <CircularProgress />
                </Stack>
            ) : isError || !data ? (
                <Stack><Typography>Error loading action items</Typography></Stack>
            ) : (
                <>
                    <Stack direction='row' alignItems='center' spacing={1}>
                        <TranslatableText
                            variant='h5'
                            english={`${data.total} action items`}
                            bengali={`${data.total.toLocaleString('bn-BD')}টি কার্যক্রম`}
                        />
                        {isFetching && <CircularProgress size={18} />}
                    </Stack>

                    <Box sx={{ margin: '0 1rem 1rem 1rem', padding: '1rem', width: '100%', opacity: isFetching ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                        {data.actionItems.length === 0 ? (
                            <TranslatableText
                                variant='body1'
                                english='No matching action items'
                                bengali='কোনো মিলে যাওয়া কার্যক্রম নেই'
                            />
                        ) : (
                            data.actionItems.map(item => (
                                <ActionLogItemCard key={item.id} actionItem={item} showWell />
                            ))
                        )}
                    </Box>

                    <Stack direction='row' spacing={2} justifyContent='space-between' alignItems='center' sx={{ my: 2 }} width='100%'>
                        <Button variant='outlined' disabled={page === 1} onClick={() => changePage(page - 1)}>
                            <TranslatableText variant='body2' english='Previous' bengali='পূর্ববর্তী' />
                        </Button>
                        <TranslatableText
                            variant='body1'
                            english={`Page ${page} of ${totalPages}`}
                            bengali={`পৃষ্ঠা ${page.toLocaleString('bn-BD')} / ${totalPages.toLocaleString('bn-BD')}`}
                        />
                        <Button variant='outlined' disabled={page >= totalPages} onClick={() => changePage(page + 1)}>
                            <TranslatableText variant='body2' english='Next' bengali='পরবর্তী' />
                        </Button>
                    </Stack>
                </>
            )}
        </>
    );
}
