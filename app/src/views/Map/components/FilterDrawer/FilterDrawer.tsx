'use client';

import { Drawer, Stack, Typography, Button, Divider, Avatar } from "@mui/material";
import TranslatableText from "@/components/TranslatableText";
import { DateRange, DepthRange, RiskFilter } from "@/views/Map/Map";
import { useLanguage } from "@/hooks/useLanguage";
import Banner from "./Banner";
import DataFilter from "./DataFilter/DataFilter";
import ShareSelectionButton from "@/components/ShareSelectionButton";

interface props {
    dateRange: DateRange
    depthRange: DepthRange
    drinkingOnly: boolean
    earliestDate: string
    geolocatedOnly: boolean
    latestDate: string
    numWells: number
    open: boolean
    riskFilter: RiskFilter
    setDateRange: (dateRange: DateRange) => void
    setDepthRange: (depthRange: DepthRange) => void
    setDrinkingOnly: (drinkingOnly: boolean) => void
    setGeolocatedOnly: (geolocatedOnly: boolean) => void
    setOpen: (open: boolean) => void
    setRiskFilter: React.Dispatch<React.SetStateAction<RiskFilter>>;
    totalWells: number
}

export default function FilterDrawer({
    dateRange,
    depthRange,
    drinkingOnly,
    earliestDate,
    geolocatedOnly,
    latestDate,
    numWells,
    open,
    riskFilter,
    setDateRange,
    setDepthRange,
    setDrinkingOnly,
    setGeolocatedOnly,
    setOpen,
    setRiskFilter,
    totalWells,
}: props) {
    const { setLanguage } = useLanguage();

    return (
        <Drawer
            open={open}
            variant='persistent'
        >
            <Banner
                setOpen={setOpen}
            />

            <DataFilter
                dateRange={dateRange}
                depthRange={depthRange}
                drinkingOnly={drinkingOnly}
                earliestDate={earliestDate}
                geolocatedOnly={geolocatedOnly}
                latestDate={latestDate}
                riskFilter={riskFilter}
                setDateRange={setDateRange}
                setDepthRange={setDepthRange}
                setDrinkingOnly={setDrinkingOnly}
                setGeolocatedOnly={setGeolocatedOnly}
                setRiskFilter={setRiskFilter}
            />

            <Stack justifyItems='center'>
                <TranslatableText
                    ml={2}
                    my={2}
                    mt={0}
                    english={`Showing ${numWells} / ${totalWells} Wells`}
                    bengali={`${numWells.toLocaleString('bn-BD')} / ${totalWells.toLocaleString('bn-BD')} নলকূপ প্রদর্শিত হচ্ছে`}
                    variant='h6'
                />

                <Stack mx={2} mb={2}>
                    <ShareSelectionButton fullWidth />
                </Stack>
            </Stack>

            <Divider/>

            <TranslatableText
                ml={2}
                my={2}
                mt={2}
                english='Select Language'
                bengali='ভাষা নির্বাচন করুন'
                variant='h6'
                fontWeight='bold'
            />

            <Stack>
                <Stack
                    direction='row'
                    alignItems='center'
                    ml={2}
                    columnGap={3}
                    onClick={() => setLanguage('english')}
                    sx={{ cursor: 'pointer' }}
                >
                    <Button
                        startIcon={
                            <Avatar
                                sx={{ height: '100%', width: '4rem', borderRadius: '8px' }}
                                src={`/british.png`}
                            />
                        }
                    />
                    <Typography>English</Typography>
                </Stack>

                <Stack
                    direction='row'
                    alignItems='center'
                    ml={2}
                    columnGap={3}
                    onClick={() => setLanguage('bengali')}
                    sx={{ cursor: 'pointer' }}
                >
                    <Button
                        startIcon={
                            <Avatar
                                sx={{ height: '100%', width: '4rem', borderRadius: '8px' }}
                                src={`/bangladesh.jpg`}
                            />
                        }
                    />
                    <Typography>বাংলা</Typography>
                </Stack>
            </Stack>
        </Drawer>
    )
}
