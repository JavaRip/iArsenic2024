'use client';

import { Box, Button, Card, FormControl, FormControlLabel, FormLabel, Grid, Radio, RadioGroup, Stack } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import React, { useState } from "react";

import dynamic from "next/dynamic";

const EnglishSpeedo = dynamic(() => import("@/components/Speedo/englishSpeedo"), { ssr: false });
const BengaliSpeedo = dynamic(() => import("@/components/Speedo/bengaliSpeedo"), { ssr: false });
import estimateTexts from "@/components/Speedo/estimateTexts";
import TranslatableText from "@/components/TranslatableText";
import PageCard from "@/components/PageCard";
import { RiskAssesment } from "@/models";

type EstimateTexts = {
    english: {
        title: string,
        body: string,
    },
    bengali: {
        title: string,
        body: string,
    }
}

export default function UnderstandingRisk(): JSX.Element {
    const [speedoValue, setSpeedoValue] = useState(2.5);
    const [warningTexts, setWarningTexts] = useState<EstimateTexts>({
        english: {
            title: estimateTexts[2].english.title,
            body: estimateTexts[2].english.body,
        },
        bengali: {
            title: estimateTexts[2].bengali.title,
            body: estimateTexts[2].bengali.body,
        }
    });

    function setOutput(riskAssesment: RiskAssesment) {
        setSpeedoValue(riskAssesment);

        const textIndex = riskAssesment - 0.5 as 0 | 1 | 2 | 3 | 4;

        setWarningTexts({
            english: {
                title: estimateTexts[textIndex].english.title,
                body: estimateTexts[textIndex].english.body,
            },
            bengali: {
                title: estimateTexts[textIndex].bengali.title,
                body: estimateTexts[textIndex].bengali.body,
            }
        });
    }


    return (
        <>
            <TranslatableText
                variant='h4'
                textAlign='center'
                english='Understanding Your Arsenic Risk Level'
                bengali='আপনার আর্সেনিক ঝুঁকি স্তর বুঝতে'
            />

            <Button
                variant='outlined'
                startIcon={<ArrowBackIcon />}
                sx={{ alignSelf: 'start' }}
                onClick={() => window.history.back()}
            >
                <TranslatableText
                    variant='body1'
                    textAlign='center'
                    english='Return'
                    bengali='ফিরে যান'
                />
            </Button>

            <PageCard>
                <TranslatableText
                    mb='1rem'
                    textAlign='center'
                    variant='h5'
                    english='What does probability mean here?'
                    bengali="এখানে 'সম্ভাবনা' বলতে কী বোঝায়?"
                />

                <TranslatableText
                    variant='body1'
                    english={`
                        In the context of our iArsenic app, "risk"
                        refers to our best estimate of the likelihood that
                        your tubewell contains arsenic at levels that could
                        be harmful.
                    `}
                    bengali={`
                        iArsenic অ্যাপের প্রেক্ষাপটে, 'সম্ভাবনা' হল আমাদের সেরা অনুমান।
                    `}
                />
            </PageCard>

            <Card
                variant='outlined'
                sx={{
                    margin: '0 1rem 1rem 1rem',
                    padding: '1rem',
                }}>
                <TranslatableText
                    mb='1rem'
                    textAlign='center'
                    variant='h5'
                    english='Output Demonstration'
                    bengali='ফলাফল দেখানো'
                />

                <Stack sx={{
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    <Box
                        className='english'
                        sx={{
                            height: '220px',
                            marginTop: '32px',
                            alignItems: 'center',
                        }}
                    >
                        <EnglishSpeedo value={speedoValue} />
                    </Box>

                    <Box
                        className='bengali'
                        sx={{
                            height: '220px',
                            marginTop: '32px',
                            alignItems: 'center',
                        }}
                    >
                        <BengaliSpeedo value={speedoValue} />
                    </Box>
                </Stack>

                <Stack sx={{ alignItems: 'center', height: '18.625em' }}>
                    <Grid item xs={12}>
                        <Box textAlign='center'>
                            <Card
                                variant='outlined'
                                sx={{ padding: '30px' }}
                            >
                                <TranslatableText
                                    variant='h5'
                                    mb='20px'
                                    english={warningTexts.english.title}
                                    bengali={warningTexts.bengali.title}
                                />

                                <TranslatableText
                                    variant='body1'
                                    mb='20px'
                                    gutterBottom
                                    english={warningTexts.english.body}
                                    bengali={warningTexts.bengali.body}
                                />
                            </Card>
                        </Box>
                    </Grid>
                </Stack>

                <FormControl component="fieldset" sx={{ marginTop: '1rem', width: '100%' }}>

                    <FormLabel component="legend" sx={{ width: '100%' }}>
                        <TranslatableText
                            variant='body1'
                            english='Select Risk Value'
                            bengali='ঝুঁকির মাত্রা নির্বাচন করুন'
                        />
                    </FormLabel>

                    <RadioGroup
                        row
                        value={speedoValue + 0.5}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            const value = (Number(event.target.value) - 0.5) as RiskAssesment;

                            setSpeedoValue(value);
                            setOutput(value);
                        }}
                        sx={{ justifyContent: 'center', width: '100%' }}
                    >
                        <Stack direction='row'>
                            {[1, 2, 3, 4, 5].map((num) => (
                                <FormControlLabel
                                    key={num}
                                    value={num}
                                    control={<Radio />}
                                    label={num.toString()}
                                />
                            ))}
                        </Stack>
                    </RadioGroup>
                </FormControl>
            </Card>

            <Button
                sx={{ width: '90%', height: '4rem', marginTop: '2rem'}}
                variant='contained'
                onClick={() => window.history.back()}
            >
                <TranslatableText
                    width='100%'
                    variant='body1'
                    english='Return'
                    bengali='ফিরে যান'
                />
            </Button>
        </>
    );
}
