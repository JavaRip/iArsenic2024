'use client';

import { MenuItem, Stack, TextField, Button, CircularProgress, Typography, InputAdornment, IconButton } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import { DropdownDivision } from '@/types';
import TranslatableText from '@/components/TranslatableText';
import { useRegionTranslations } from '@/hooks/useRegionTranslations';
import { FiltersType } from '../FiltersType';

type Region = FiltersType['region'];

// Ordered from broadest to narrowest; changing a level clears those below it
const LEVELS = ['division', 'district', 'upazila', 'union', 'mouza'] as const;

type Level = typeof LEVELS[number];

const EMPTY_REGION: Region = { division: '', district: '', upazila: '', union: '', mouza: '' };

interface Props {
    dropdownData: DropdownDivision[];
    region: Region;
    setRegion: (region: Region) => void;
}

export default function RegionFilter({
    dropdownData,
    region,
    setRegion,
}: Props) {
    const {
        data: regionTranslations,
        isLoading: isTranslationsLoading,
        isError: isTranslationsError,
    } = useRegionTranslations();

    if (isTranslationsLoading) {
        return (
            <Stack direction='column' alignContent='center' justifyContent='center'>
                <CircularProgress />
            </Stack>
        );
    }

    if (isTranslationsError || !regionTranslations) {
        return (
            <Stack>
                <Typography>Error loading page data</Typography>
            </Stack>
        );
    }

    const division = dropdownData.find(d => d.division === region.division);
    const district = division?.districts.find(d => d.district === region.district);
    const upazila = district?.upazilas.find(u => u.upazila === region.upazila);
    const union = upazila?.unions.find(u => u.union === region.union);

    const fields: {
        level: Level
        english: string
        translations: Record<string, string>
        options: string[] | undefined
    }[] = [
        {
            level: 'division',
            english: 'Division',
            translations: regionTranslations.Divisions,
            options: dropdownData.map(d => d.division),
        },
        {
            level: 'district',
            english: 'District',
            translations: regionTranslations.Districts,
            options: division?.districts.map(d => d.district),
        },
        {
            level: 'upazila',
            english: 'Upazila',
            translations: regionTranslations.Upazilas,
            options: district?.upazilas.map(u => u.upazila),
        },
        {
            level: 'union',
            english: 'Union',
            translations: regionTranslations.Unions,
            options: upazila?.unions.map(u => u.union),
        },
        {
            level: 'mouza',
            english: 'Mouza',
            translations: regionTranslations.Mouzas,
            options: union?.mouzas,
        },
    ];

    // Set one level and reset every level below it in a single update
    function setLevel(level: Level, value: string) {
        const index = LEVELS.indexOf(level);
        const next = { ...region, [level]: value };

        for (const below of LEVELS.slice(index + 1)) {
            next[below] = '';
        }

        setRegion(next);
    }

    return (
        <Stack spacing={2}>
            <Button
                variant="outlined"
                disabled={!region.division}
                onClick={() => setRegion(EMPTY_REGION)}
            >
                <TranslatableText
                    variant='body1'
                    english='Clear Region Filter'
                    bengali='অঞ্চল ফিল্টার মুছে ফেলুন'
                />
            </Button>

            {fields.map(({ level, english, translations, options }) => {
                const value = region[level];

                return (
                    <TextField
                        key={level}
                        select
                        value={options?.includes(value) ? value : ''}
                        onChange={e => setLevel(level, e.target.value)}
                        fullWidth
                        disabled={!options}
                        label={
                            <TranslatableText
                                variant='body1'
                                english={english}
                                bengali={translations[level]}
                            />
                        }
                        slotProps={{
                            input: {
                                endAdornment: value ? (
                                    <InputAdornment position='end' sx={{ mr: 3 }}>
                                        <IconButton
                                            size='small'
                                            aria-label={`Clear ${english}`}
                                            onMouseDown={e => e.stopPropagation()}
                                            onClick={() => setLevel(level, '')}
                                        >
                                            <ClearIcon fontSize='small' />
                                        </IconButton>
                                    </InputAdornment>
                                ) : undefined,
                            },
                        }}
                    >
                        {options?.map(option => (
                            <MenuItem key={option} value={option}>
                                <TranslatableText
                                    variant='body1'
                                    english={option}
                                    bengali={translations[option.toLowerCase()]}
                                />
                            </MenuItem>
                        )) ?? []}
                    </TextField>
                );
            })}
        </Stack>
    );
}
