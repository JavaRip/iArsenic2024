'use client';

import { Box, Chip, IconButton, Stack } from "@mui/material";
import ClearIcon from '@mui/icons-material/Clear';
import TranslatableText from "@/components/TranslatableText";
import DateField from "./DateField";

interface Props {
    earliestAvailableDate: string
    latestAvailableDate: string
    dateRange: { from: string, to: string }
    setDateRange: (dateRange: { from: string, to: string }) => void
}

interface Preset {
    english: string
    bengali: string
    days: number | null
}

const PRESETS: Preset[] = [
    { english: 'All time', bengali: 'সব সময়', days: null },
    { english: 'Last 7 days', bengali: 'গত ৭ দিন', days: 7 },
    { english: 'Last 30 days', bengali: 'গত ৩০ দিন', days: 30 },
    { english: 'Last 3 months', bengali: 'গত ৩ মাস', days: 90 },
    { english: 'Last year', bengali: 'গত বছর', days: 365 },
];

// Format in local time so presets aren't shifted a day by UTC conversion
function toDateStr(d: Date): string {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function presetFrom(days: number | null): string {
    if (days == null) return '';
    const d = new Date();
    d.setDate(d.getDate() - (days - 1));
    return toDateStr(d);
}

export default function DateRangeFilter({
    earliestAvailableDate,
    latestAvailableDate,
    dateRange,
    setDateRange,
}: Props) {
    const activePreset = dateRange.to === ''
        ? PRESETS.find(p => presetFrom(p.days) === dateRange.from)
        : undefined;

    function handleFromChange(from: string) {
        // Keep the range valid if the start moves past the end
        const to = dateRange.to && from && from > dateRange.to ? from : dateRange.to;
        setDateRange({ from, to });
    }

    function handleToChange(to: string) {
        const from = dateRange.from && to && to < dateRange.from ? to : dateRange.from;
        setDateRange({ from, to });
    }

    return (
        <Box mt='16px'>
            <TranslatableText
                mb='8px'
                fontWeight='bold'
                english='Date Range Filter'
                bengali='তারিখ পরিসর ফিল্টার'
            />

            <Stack direction='row' flexWrap='wrap' gap={1} mb={2}>
                {PRESETS.map(preset => (
                    <Chip
                        key={preset.english}
                        clickable
                        color={activePreset === preset ? 'primary' : 'default'}
                        variant={activePreset === preset ? 'filled' : 'outlined'}
                        onClick={() => setDateRange({ from: presetFrom(preset.days), to: '' })}
                        label={
                            <TranslatableText
                                variant='body2'
                                english={preset.english}
                                bengali={preset.bengali}
                            />
                        }
                    />
                ))}
            </Stack>

            <Stack direction='row' gap={1} alignItems='center'>
                {/* Fields wrap onto two rows in narrow containers like the map drawer */}
                <Stack direction='row' flexWrap='wrap' gap={2} flex={1} minWidth={0}>
                    <DateField
                        value={dateRange.from}
                        onChange={handleFromChange}
                        min={earliestAvailableDate}
                        max={dateRange.to || latestAvailableDate}
                        label={
                            <TranslatableText
                                variant='body1'
                                english='From'
                                bengali='থেকে'
                            />
                        }
                    />

                    <DateField
                        value={dateRange.to}
                        onChange={handleToChange}
                        min={dateRange.from || earliestAvailableDate}
                        max={latestAvailableDate}
                        label={
                            <TranslatableText
                                variant='body1'
                                english='To'
                                bengali='পর্যন্ত'
                            />
                        }
                    />
                </Stack>

                <IconButton
                    aria-label='Clear date range'
                    disabled={!dateRange.from && !dateRange.to}
                    onClick={() => setDateRange({ from: '', to: '' })}
                >
                    <ClearIcon />
                </IconButton>
            </Stack>
        </Box>
    )
}
