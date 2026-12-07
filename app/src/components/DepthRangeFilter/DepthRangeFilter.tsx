'use client';

import { Slider, Box } from "@mui/material";
import { useState } from "react";
import TranslatableText from "@/components/TranslatableText";
import { useUnits } from "@/hooks/useUnits";

interface props {
    depthRange: { from: number, to: number }
    setDepthRange: (depthRange: { from: number, to: number }) => void
}

const M_TO_FT = 3.281;

export default function DepthRangeFilter({
    depthRange,
    setDepthRange,
}: props) {
    const { units } = useUnits();
    const inFeet = units === 'feet';

    const toDisplay = (m: number) => inFeet ? Math.round(m * M_TO_FT) : m;
    const toMeters = (d: number) => inFeet ? Math.round(d / M_TO_FT) : d;

    // Held locally while dragging so the filter only applies on release
    const [dragValue, setDragValue] = useState<number[] | null>(null);
    const [prevRange, setPrevRange] = useState(depthRange);

    // Drop the local value once the committed range comes back from the URL
    if (prevRange.from !== depthRange.from || prevRange.to !== depthRange.to) {
        setPrevRange(depthRange);
        setDragValue(null);
    }

    const sliderMax = inFeet ? 1640 : 500;
    const sliderValue = dragValue ?? [toDisplay(depthRange.from), toDisplay(depthRange.to)];

    function handleDepthRangeChange(_: Event, newValue: number | number[]) {
        if (!Array.isArray(newValue)) throw new Error('set depth value is not array');
        setDragValue(newValue);
    }

    function handleDepthRangeCommit(_: Event | React.SyntheticEvent, newValue: number | number[]) {
        if (!Array.isArray(newValue)) throw new Error('set depth value is not array');
        const from = toMeters(newValue[0]);
        const to = toMeters(newValue[1]);

        if (from === depthRange.from && to === depthRange.to) {
            setDragValue(null);
            return;
        }

        setDepthRange({ from, to });
    }

    return (
        <Box mt='16px'>
            <TranslatableText
                mb='8px'
                fontWeight='bold'
                english={inFeet ? 'Depth Range Filter (ft)' : 'Depth Range Filter (m)'}
                bengali={inFeet ? 'গভীরতার পরিসর ফিল্টার (ফুট)' : 'গভীরতার পরিসর ফিল্টার (মিটার)'}
            />
            <Slider
                sx={{ mx: '12px', width: 'calc(100% - 24px)' }}
                onChange={handleDepthRangeChange}
                onChangeCommitted={handleDepthRangeCommit}
                value={sliderValue}
                valueLabelDisplay="auto"
                min={0}
                max={sliderMax}
                step={1}
                marks={[
                    { value: 0, label: 0 },
                    { value: sliderMax, label: sliderMax },
                ]}
            />
        </Box>
    )
}
