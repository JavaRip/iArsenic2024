'use client';

import TranslatableText from "@/components/TranslatableText";
import PageCard from "@/components/PageCard";
import { Button, List, ListItem } from "@mui/material";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function PrivacyPolicy(): JSX.Element {
    return (
        <>
            <TranslatableText
                width='100%'
                variant='h4'
                mb='1rem'
                textAlign='center'
                english='Privacy Policy'
                bengali='গোপনীয়তা নীতি'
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

            <PageCard gap='0'>
                <TranslatableText
                    width='100%'
                    variant='h5'
                    mb='1rem'
                    textAlign='center'
                    english='Our Data Practices'
                    bengali='আমাদের ডেটা ব্যবস্থাপনা'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    fontWeight='bold'
                    english='Our Commitment'
                    bengali='আমাদের অঙ্গীকার'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    mb='1rem'
                    english={`
                        At iArsenic, we are committed to protecting your
                        privacy. This document explains how we handle the
                        data you provide when using our app. Our goal is
                        to provide you with a secure and trustworthy
                        experience while using our service to assess
                        arsenic risk in your tubewell.
                    `}
                    bengali={`
                        iArsenic-এ আমরা আপনার গোপনীয়তা রক্ষা করার জন্য প্রতিশ্রুতিবদ্ধ। এই নীতিতে ব্যাখ্যা করা হয়েছে, আপনি যখন আমাদের অ্যাপ ব্যবহার করেন তখন আপনার দেওয়া তথ্য আমরা কীভাবে ব্যবহার করি।
                    `}
                />
            </PageCard>

            <PageCard gap='0'>
                <TranslatableText
                    width='100%'
                    variant='h5'
                    textAlign="center"
                    mb='1rem'
                    english='Data Collection'
                    bengali='ডেটা সংগ্রহ'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    fontWeight='bold'
                    english='What We Collect'
                    bengali='আমরা কী সংগ্রহ করি'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    mb='1rem'
                    english={`To estimate arsenic levels, we ask you to input the following details`}
                    bengali='আমরা আপনাকে কিছু তথ্য দিতে বলি—যেমন'
                />

                <List sx={{ mb: '1rem', width: '100%' }}>
                    <ListItem>
                        <TranslatableText
                            variant='body1'
                            english={`• The administrative region of your tubewell`}
                            bengali={`• আপনার নলকূপের অবস্থান (বিভাগ, জেলা ইত্যাদি)`}
                        />
                    </ListItem>

                    <ListItem>
                        <TranslatableText
                            variant='body1'
                            english={`• The depth of the well`}
                            bengali={`• নলকূপের গভীরতা`}
                        />
                    </ListItem>

                    <ListItem>
                        <TranslatableText
                            variant='body1'
                            english={`• The color of any staining on the well platform`}
                            bengali={`• নলকূপের সিমেন্টের মেঝেতে কোনো দাগ আছে কি না এবং কী রঙ`}
                        />
                    </ListItem>
                </List>
            </PageCard>

            <PageCard gap='0'>
                <TranslatableText
                    width='100%'
                    variant='h5'
                    textAlign="center"
                    mb='1rem'
                    english='Data Use'
                    bengali='ডেটা ব্যবহার'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    mb='1rem'
                    english={`
                        We use the data you provide to calculate the probability
                        of arsenic presence in your groundwater. These
                        calculations are based on aggregated data and scientific
                        models developed through extensive research.
                    `}
                    bengali={`
                        আপনার দেওয়া তথ্য ব্যবহার করে আমরা হিসাব করি—আপনার পানিতে আর্সেনিক থাকতে পারে কি না।
                    `}
                />
            </PageCard>

            <PageCard gap='0'>
                <TranslatableText
                    width='100%'
                    variant='h5'
                    mb='1rem'
                    textAlign="center"
                    english='Data Protection'
                    bengali='ডেটা সুরক্ষা'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    mb='1rem'
                    english={`
                        All data is stored on secure cloud servers, which
                        are protected with the latest encryption technologies.
                        We ensure that all data used for analysis remains
                        anonymous.
                    `}
                    bengali={`
                        সব ডেটা নিরাপদ ক্লাউড সার্ভারে রাখা হয় এবং সব ডেটা সম্পূর্ণ নামবিহীন থাকে।
                    `}
                />
            </PageCard>

            <PageCard gap='0'>
                <TranslatableText
                    width='100%'
                    variant='h5'
                    mb='1rem'
                    textAlign="center"
                    english='User Consent'
                    bengali='ব্যবহারকারীর সম্মতি'
                />

                <TranslatableText
                    width='100%'
                    variant='body1'
                    mb='1rem'
                    english={`
                        By using our app and providing the requested
                        information, you consent to our use of your
                        anonymized data as described above.
                    `}
                    bengali={`
                        আপনি যখন আমাদের অ্যাপ ব্যবহার করেন এবং তথ্য দেন, তখন আপনি আমাদের এই ডেটা ব্যবহারে সম্মতি দিচ্ছেন।
                    `}
                />
            </PageCard>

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
