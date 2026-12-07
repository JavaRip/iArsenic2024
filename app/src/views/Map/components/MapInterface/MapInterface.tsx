'use client';

import { useState } from "react";
import { DateRange, DepthRange, RiskFilter } from "@/views/Map/Map";
import Fabs from "./Fabs";
import FilterDrawer from "../FilterDrawer/FilterDrawer";

interface MapInterfaceProps {
    drinkingOnly: boolean,
    earliestDate: string,
    latestDate: string,
    setDrinkingOnly: (value: boolean) => void;
    dateRange: DateRange
    setDateRange: (dates: DateRange) => void
    depthRange: DepthRange
    setDepthRange: (depths: DepthRange) => void
    riskFilter: RiskFilter
    setRiskFilter: React.Dispatch<React.SetStateAction<RiskFilter>>;
    geolocatedOnly: boolean
    setGeolocatedOnly: (value: boolean) => void
    numWells: number
    totalWells: number
}

export default function MapInterface({
    dateRange,
    depthRange,
    earliestDate,
    latestDate,
    drinkingOnly,
    geolocatedOnly,
    numWells,
    riskFilter,
    setDateRange,
    setDepthRange,
    setDrinkingOnly,
    setGeolocatedOnly,
    setRiskFilter,
    totalWells,
}: MapInterfaceProps) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Fabs
                open={open}
                setOpen={setOpen}
            />
            <FilterDrawer
                dateRange={dateRange}
                depthRange={depthRange}
                earliestDate={earliestDate}
                latestDate={latestDate}
                drinkingOnly={drinkingOnly}
                geolocatedOnly={geolocatedOnly}
                numWells={numWells}
                open={open}
                riskFilter={riskFilter}
                setDateRange={setDateRange}
                setDepthRange={setDepthRange}
                setDrinkingOnly={setDrinkingOnly}
                setGeolocatedOnly={setGeolocatedOnly}
                setOpen={setOpen}
                setRiskFilter={setRiskFilter}
                totalWells={totalWells}
            />
        </>
    );
}
