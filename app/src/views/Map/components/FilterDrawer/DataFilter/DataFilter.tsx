'use client';

import { Box } from "@mui/material";
import TranslatableText from "@/components/TranslatableText";
import DateRangeFilter from "@/components/DateRangeFilter";
import DepthRangeFilter from "@/components/DepthRangeFilter";
import { DateRange, DepthRange, RiskFilter } from "@/views/Map/Map";
import RiskLevelFilter from "./RiskLevelFilter";
import AttributeFilter from "../AttributeFilter/AttributeFilter";

interface props {
    dateRange: DateRange
    depthRange: DepthRange
    drinkingOnly: boolean
    earliestDate: string
    geolocatedOnly: boolean
    latestDate: string
    riskFilter: RiskFilter
    setDateRange: (dateRange: DateRange) => void
    setDepthRange: (depthRange: DepthRange) => void
    setDrinkingOnly: (drinkingOnly: boolean) => void
    setGeolocatedOnly: (geolocatedOnly: boolean) => void
    setRiskFilter: React.Dispatch<React.SetStateAction<RiskFilter>>;
}

export default function DataFilter({
    dateRange,
    depthRange,
    drinkingOnly,
    earliestDate,
    geolocatedOnly,
    latestDate,
    riskFilter,
    setDateRange,
    setDepthRange,
    setDrinkingOnly,
    setGeolocatedOnly,
    setRiskFilter,
}: props) {
    return (
        <Box
            sx={{
                bottom: 0,
                right: 0,
                zIndex: 1000,
                p: 2,
                ml: 2,
                mr: 2,
                // Keeps the drawer narrow; the shared filters fill their container
                width: '320px',
                maxWidth: 'calc(100vw - 32px)',
                boxSizing: 'border-box',
                backgroundColor: 'white',
            }}
        >
            <TranslatableText
                fontWeight='bold'
                variant='h5'
                english='Data Filter'
                bengali='তথ্য ফিল্টার'
            />

            <AttributeFilter
                drinkingOnly={drinkingOnly}
                geolocatedOnly={geolocatedOnly}
                setDrinkingOnly={setDrinkingOnly}
                setGeolocatedOnly={setGeolocatedOnly}
            />

            <RiskLevelFilter
                riskFilter={riskFilter}
                setRiskFilter={setRiskFilter}
            />

            <DepthRangeFilter
                depthRange={depthRange}
                setDepthRange={setDepthRange}
            />

            <DateRangeFilter
                earliestAvailableDate={earliestDate}
                latestAvailableDate={latestDate}
                dateRange={dateRange}
                setDateRange={setDateRange}
            />
        </Box>
    )
}
