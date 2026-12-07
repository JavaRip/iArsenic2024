'use client';

import { LineChart } from "@mui/x-charts";
import PageCard from "@/components/PageCard";
import TranslatableText from "@/components/TranslatableText";
import { Well } from "@/models";
import getLineChartData from "../utils/getLineChartData";
import { Box } from "@mui/material";
import { useEffect, useState } from "react";

interface props {
    wells: Well[]
}

const COLORS = ['#02b2af', '#2e96ff', '#b800d8', '#60009b'];

function useBodyLanguage(): 'english' | 'bengali' {
    const [lang, setLang] = useState<'english' | 'bengali'>(() => {
        if (typeof window === 'undefined') return 'bengali';
        const cls = document.body.className;
        if (cls === 'english' || cls === 'bengali') return cls;
        return (localStorage.getItem('language') as 'english' | 'bengali') || 'bengali';
    });

    useEffect(() => {
        const obs = new MutationObserver(() => {
            const cls = document.body.className;
            if (cls === 'english' || cls === 'bengali') setLang(cls);
        });
        obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
        return () => obs.disconnect();
    }, []);

    return lang;
}

export default function LineChartComponent({ wells }: props) {
    const language = useBodyLanguage();
    const en = language === 'english';

    const {
        labels: lineLabels,
        allWellsCumulative,
        geolocatedWellsCumulative,
        predictedWellsCumulative,
        geolocatedPredictedWellsCumulative,
    } = getLineChartData(wells)

    const xAxis = [{ data: lineLabels, scaleType: "point" as const }];

    return (
        <PageCard expandable="1280px">
            <TranslatableText
                english='All Time Cumulative Data'
                bengali="সর্বমোট সম্মিলিত তথ্য"
                mb='1rem'
                textAlign="center"
                variant='h5'
            />
            <Box sx={{ width: '100%' }}>
                <LineChart
                    xAxis={xAxis}
                    series={[
                        { label: en ? "All wells"              : "সব নলকূপ",                       data: allWellsCumulative,                color: COLORS[0] },
                        { label: en ? "Predicted"              : "পূর্বাভাসকৃত নলকূপ",             data: predictedWellsCumulative,          color: COLORS[1] },
                        { label: en ? "Geolocated"             : "অবস্থানসহ নলকূপ",               data: geolocatedWellsCumulative,         color: COLORS[2] },
                        { label: en ? "Geolocated & Predicted" : "অবস্থান ও পূর্বাভাস সহ নলকূপ", data: geolocatedPredictedWellsCumulative, color: COLORS[3] },
                    ]}
                    height={360}
                    margin={{ left: 48, right: 16, top: 16, bottom: 96 }}
                    sx={{ '& .MuiChartsLegend-label': { fontSize: '16px' } }}
                    slotProps={{
                        legend: {
                            position: { vertical: "bottom", horizontal: "center" },
                        },
                    }}
                />
            </Box>
        </PageCard>
    )
}
