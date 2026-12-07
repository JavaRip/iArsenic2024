'use client';

import {
    Box,
    IconButton,
    Collapse,
    TextField,
    MenuItem,
    Checkbox,
    FormControlLabel,
    Stack,
    Divider,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import RegionFilter from './filter/RegionFilter';
import { DropdownDivision } from '@/types';
import { FiltersType } from './FiltersType';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';
import DepthRangeFilter from '@/components/DepthRangeFilter';
import RiskLevelFilter from './filter/RiskLevelFilter';
import ShareSelectionButton from '@/components/ShareSelectionButton';
import DateRangeFilter from '@/components/DateRangeFilter';

interface props {
    minDate: string;
    maxDate: string;
    dropdownData: DropdownDivision[];
    filters: FiltersType;
    setFilters: (filters: FiltersType) => void;
    filterOpen: boolean;
    setFilterOpen: (open: boolean) => void
    // Own/guest filters are meaningless when the list is one user's wells
    hideOwnershipFilters?: boolean
}

export default function Filter({
    minDate,
    maxDate,
    dropdownData,
    filters,
    setFilters,
    filterOpen,
    setFilterOpen,
    hideOwnershipFilters = false,
}: props) {
    function handleCheckboxChange(field: keyof typeof filters) {
        setFilters({
            ...filters,
            [field]: !filters[field],
        });
    }

    function handleTextChange(field: keyof typeof filters, value: string) {
        setFilters({
            ...filters,
            [field]: value,
        });
    }

    function setDateRange({
        from,
        to,
    }: {
        from: string,
        to: string,
    }) {
        setFilters({
            ...filters,
            afterDate: from,
            beforeDate: to,
        })
    }

    function setDepthRange({
        from,
        to,
    }: {
        from: number,
        to: number,
    }) {
        setFilters({
            ...filters,
            aboveDepth: from,
            belowDepth: to,
        })
    }

    return (
        <PageCard>
            <Box
                display="flex"
                flexDirection='row'
                justifyContent='space-between'
                width='100%'
            >
                <Box
                    display='flex'
                    flexDirection='row'
                    onClick={() => setFilterOpen(!filterOpen)}
                    sx={{
                        cursor: 'pointer',
                    }}
                >
                    <IconButton>
                        <FilterListIcon />
                    </IconButton>

                    <TranslatableText
                        variant='h6'
                        english='Filters'
                        bengali='ফিল্টারসমূহ'
                    />
                </Box>

                <Box display='flex' alignItems='center'>
                    <ShareSelectionButton />
                </Box>
            </Box>

            <Collapse in={filterOpen}>
                <Stack spacing={2}>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={filters.geolocated}
                                onChange={() => handleCheckboxChange('geolocated')}
                            />
                        }
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Geolocated'
                                bengali='ভৌগোলিক অবস্থানযুক্ত'
                            />
                        }
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={filters.hasImages}
                                onChange={() => handleCheckboxChange('hasImages')}
                            />
                        }
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Includes Images'
                                bengali='ছবি অন্তর্ভুক্'
                            />
                        }
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={filters.complete}
                                onChange={() => handleCheckboxChange('complete')}
                            />
                        }
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Complete Well'
                                bengali='সম্পূর্ণ কূপ'
                            />
                        }
                    />

                    {!hideOwnershipFilters && (
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={filters.ownWells}
                                    onChange={() => handleCheckboxChange('ownWells')}
                                />
                            }
                            label={
                                <TranslatableText
                                    variant='body1'
                                    english='Own Wells Only'
                                    bengali='শুধুমাত্র নিজের কূপ'
                                />
                            }
                        />
                    )}

                    {!hideOwnershipFilters && (
                        <TextField
                            select
                            value={filters.guestWells}
                            onChange={(e) => handleTextChange('guestWells', e.target.value)}
                            fullWidth
                            label={
                                <TranslatableText
                                    variant='body1'
                                    english='Guest Wells'
                                    bengali='অতিথি কূপ'
                                />
                            }
                        >
                            <MenuItem value="any">
                                <TranslatableText
                                    variant='body1'
                                    english='Any'
                                    bengali='যেকোনো'
                                />
                            </MenuItem>
                            <MenuItem value="only">
                                <TranslatableText
                                    variant='body1'
                                    english='Only'
                                    bengali='শুধুমাত্র'
                                />
                            </MenuItem>
                            <MenuItem value="exclude">
                                <TranslatableText
                                    variant='body1'
                                    english='Exclude'
                                    bengali='বাদ দিন'
                                />
                            </MenuItem>
                        </TextField>
                    )}

                    <TextField
                        select
                        value={filters.flooding}
                        onChange={(e) => handleTextChange('flooding', e.target.value)}
                        fullWidth
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Flooding'
                                bengali='পানিতে ডুবে যাওয়া'
                            />
                        }
                    >
                        <MenuItem value="any">
                            <TranslatableText
                                variant='body1'
                                english='Any'
                                bengali='যেকোনো'
                            />
                        </MenuItem>
                        <MenuItem value="true">
                            <TranslatableText
                                variant='body1'
                                english='Yes'
                                bengali='হ্যাঁ'
                            />
                        </MenuItem>
                        <MenuItem value="false">
                            <TranslatableText
                                variant='body1'
                                english='No'
                                bengali='না'
                            />
                        </MenuItem>
                    </TextField>

                    <TextField
                        select
                        value={filters.staining}
                        onChange={(e) => handleTextChange('staining', e.target.value)}
                        fullWidth
                        label={
                            <TranslatableText
                                variant='body1'
                                english='Staining'
                                bengali='দাগের ধরন'
                            />
                        }
                    >
                        <MenuItem value="any">
                            <TranslatableText
                                variant='body1'
                                english='Any'
                                bengali='যেকোনো'
                            />
                        </MenuItem>
                        <MenuItem value="red">
                            <TranslatableText
                                variant='body1'
                                english='Red'
                                bengali='লাল'
                            />
                        </MenuItem>
                        <MenuItem value="black">
                            <TranslatableText
                                variant='body1'
                                english='Black'
                                bengali='কালো'
                            />
                        </MenuItem>
                    </TextField>

                    <RiskLevelFilter
                        riskLevels={filters.riskLevels}
                        setRiskLevels={riskLevels => setFilters({ ...filters, riskLevels })}
                    />

                    <DepthRangeFilter
                        setDepthRange={setDepthRange}
                        depthRange={{
                            from: filters.aboveDepth,
                            to: filters.belowDepth,
                        }}
                    />

                    <DateRangeFilter
                        earliestAvailableDate={
                            minDate || new Date().toISOString().split('T')[0]
                        }
                        latestAvailableDate={
                            maxDate || new Date().toISOString().split('T')[0]
                        }
                        dateRange={{
                            from: filters.afterDate,
                            to: filters.beforeDate,
                        }}
                        setDateRange={setDateRange}
                    />

                    <Divider />

                    <TranslatableText
                        variant='h5'
                        english='Region'
                        bengali='অঞ্চল'
                    />
                    <RegionFilter
                        dropdownData={dropdownData}
                        region={filters.region}
                        setRegion={region => setFilters({ ...filters, region })}
                    />

                </Stack>
            </Collapse>
        </PageCard>
    );
}
