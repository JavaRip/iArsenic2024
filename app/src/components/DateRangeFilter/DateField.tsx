'use client';

import { Box, InputAdornment, TextField, Typography } from "@mui/material";
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { ReactNode, useRef } from "react";

interface Props {
    label: ReactNode
    value: string
    min?: string
    max?: string
    onChange: (value: string) => void
}

// Native date inputs render digits in the browser's locale, so show a
// formatted value instead and open the native picker from a hidden input
export default function DateField({
    label,
    value,
    min,
    max,
    onChange,
}: Props) {
    const inputRef = useRef<HTMLInputElement>(null);

    function formatDate(dateStr: string, locale: string): string {
        const [y, m, d] = dateStr.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString(
            locale,
            { month: 'short', day: 'numeric', year: 'numeric' },
        );
    }

    function openPicker() {
        const input = inputRef.current;
        if (!input) return;

        try {
            input.showPicker();
        } catch {
            input.focus();
            input.click();
        }
    }

    return (
        <Box position='relative' flex='1 1 150px' minWidth={0}>
            <TextField
                size='small'
                fullWidth
                onClick={openPicker}
                onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openPicker();
                    }
                }}
                label={label}
                slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { readOnly: true, style: { width: 0, paddingLeft: 0, paddingRight: 0 } },
                    input: {
                        sx: { cursor: 'pointer' },
                        // Both languages rendered; globals.css hides the inactive one
                        startAdornment: (
                            <Box flexGrow={1} py='8.5px' color={value ? 'text.primary' : 'text.secondary'}>
                                <Typography className='english' variant='body1' noWrap>
                                    {value ? formatDate(value, 'en-US') : 'Any'}
                                </Typography>
                                <Typography className='bengali' variant='body1' noWrap>
                                    {value ? formatDate(value, 'bn-BD') : 'যেকোনো'}
                                </Typography>
                            </Box>
                        ),
                        endAdornment: (
                            <InputAdornment position='end'>
                                <CalendarMonthIcon fontSize='small' />
                            </InputAdornment>
                        ),
                    },
                }}
            />

            <input
                ref={inputRef}
                type='date'
                value={value}
                min={min}
                max={max}
                onChange={e => onChange(e.target.value)}
                tabIndex={-1}
                aria-hidden
                style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: 0,
                    opacity: 0,
                    border: 0,
                    padding: 0,
                    pointerEvents: 'none',
                }}
            />
        </Box>
    )
}
