'use client';

import { Box, Stack } from '@mui/material';
import TranslatableText from '@/components/TranslatableText';
import { sectionFontStyle } from './Splash';

export default function TheResearchSection(): JSX.Element {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: { xs: 'auto', lg: '80vh' },
                py: { xs: 10, md: 14 },
                textAlign: 'center',
                color: 'white',
                overflow: 'hidden',
                rowGap: '4rem',
                position: 'relative',
                backgroundColor: '#0C2018',
            }}
            px={{ xs: 2, sm: 3, md: 6 }}
        >
            <TranslatableText
                variant='h3'
                english='The Research'
                bengali='গবেষণা'
            />

            <Stack
                direction={{ xs: 'column', xl: 'row-reverse' }}
                alignItems='center'
                justifyContent='center'
                gap={{ xs: 4, xl: 8 }}
                width='100%'
                maxWidth='1400px'
            >
                <Box sx={{ flex: 1, maxWidth: { xs: '100%', xl: '55%' }, minWidth: { xl: '480px' } }}>
                    <TranslatableText
                        variant='h5'
                        sx={{ ...sectionFontStyle }}
                        english={`
                            iArsenic is built on decades of groundwater research and collective scientific understanding. The app uses simple, easy-to-observe inputs — such as well depth, location, and platform staining — to estimate whether a tubewell is likely safe.
                        `}
                        bengali={`
                            iArsenic অ্যাপটি বহু বছরের গবেষণা এবং বিজ্ঞানীদের যৌথ জ্ঞান ও অভিজ্ঞতার ভিত্তিতে তৈরি হয়েছে। এই অ্যাপটি সহজ কিছু তথ্য — যেমন টিউবওয়েলের গভীরতা, অবস্থান, এবং প্ল্যাটফর্মে থাকা দাগের রং — ব্যবহার করে একটি টিউবওয়েল নিরাপদ কি না তা অনুমান করে।
                        `}
                    />
                    <TranslatableText
                        variant='h5'
                        sx={{ ...sectionFontStyle }}
                        english={`
                            Over time, scientists working across Bangladesh and other arsenic-affected regions have uncovered important patterns in groundwater quality. Deep wells — typically deeper than 150 metres — are often arsenic-safe, especially in the south of the country. In the north, arsenic tends to be less widespread, and safe water can sometimes be found at shallower depths.
                        `}
                        bengali={`
                            বাংলাদেশসহ আর্সেনিক-প্রবণ অনেক অঞ্চলে কাজ করা বিজ্ঞানীরা পানির গুণগত মান নিয়ে কয়েকটি গুরুত্বপূর্ণ বৈজ্ঞানিক ধারা খুঁজে পেয়েছেন। সাধারণভাবে, ১৫০ মিটার বা তার চেয়ে গভীর টিউবওয়েলগুলো বেশি নিরাপদ, বিশেষ করে দেশের দক্ষিণাঞ্চলে।
                        `}
                    />
                    <TranslatableText
                        variant='h5'
                        sx={{ ...sectionFontStyle }}
                        english={`
                            The iArsenic app combines these global and regional insights with field observations, feeding them into a cloud-based AI model trained on millions of test results — giving people guidance that's grounded in science, even when no chemical test is available.
                        `}
                        bengali={`
                            iArsenic অ্যাপটি এই ধরণের সার্বজনীন ও আঞ্চলিক ধারণাগুলো মাঠপর্যায়ের তথ্যের সঙ্গে একত্র করে, এবং সেগুলোকে ক্লাউড-ভিত্তিক একটি কৃত্রিম বুদ্ধিমত্তা মডেলের মাধ্যমে বিশ্লেষণ করে — কোনো রাসায়নিক পরীক্ষা ছাড়াই তাৎক্ষণিক ঝুঁকির অনুমান দেয়।
                        `}
                    />
                </Box>

                <Box sx={{ flexShrink: 0, maxWidth: { xs: '100%', xl: '500px' }, minWidth: { xl: '280px' } }}>
                    <img
                        style={{
                            maxWidth: '100%',
                            maxHeight: '42rem',
                            height: 'auto',
                            borderRadius: '12px',
                            display: 'block',
                        }}
                        src='/scientists-society.png'
                        alt='Project Concept Diagram'
                    />
                </Box>
            </Stack>

            <Stack
                direction={{ xs: 'column', xl: 'row' }}
                alignItems='center'
                justifyContent='center'
                gap={{ xs: 4, xl: 8 }}
                width='100%'
                maxWidth='1400px'
            >
                <Box sx={{ flex: 1, maxWidth: { xs: '100%', xl: '55%' }, minWidth: { xl: '480px' } }}>
                    <TranslatableText
                        variant='h5'
                        sx={{ ...sectionFontStyle }}
                        english={`
                            When you're at a tubewell, one thing you can look for is the colour of stains on the platform, as shown in these photos. Black staining from manganese oxide suggests that the well is likely arsenic-free. Red or yellow staining from iron oxide may indicate the presence of arsenic, especially in shallow wells. This visual clue about underground water conditions was first observed by UCL Professor John McArthur in West Bengal. (Photos by the PI, west-central Bangladesh.)
                        `}
                        bengali={`
                            যখন আপনি কোনো টিউবওয়েলের পাশে থাকবেন, তখন প্ল্যাটফর্মে থাকা দাগের রঙ লক্ষ্য করুন। বাম ছবিতে কালো দাগটি ম্যাঙ্গানিজ অক্সাইড থেকে এসেছে, যা ইঙ্গিত দেয় যে ঐ টিউবওয়েলের পানি সম্ভবত আর্সেনিকমুক্ত। ডান ছবিতে লাল বা হলদে দাগ বিশেষ করে অগভীর টিউবওয়েলে আর্সেনিক থাকার সম্ভাবনা নির্দেশ করে। (ছবি: প্রকল্প পরিচালক কর্তৃক বাংলাদেশের পশ্চিমাঞ্চল থেকে তোলা)
                        `}
                    />
                </Box>

                <Box sx={{ flexShrink: 0, maxWidth: { xs: '100%', xl: '500px' }, minWidth: { xl: '280px' } }}>
                    <img
                        style={{
                            maxWidth: '100%',
                            maxHeight: '42rem',
                            height: 'auto',
                            borderRadius: '12px',
                            display: 'block',
                        }}
                        src='/splashPage/red_vs_black_staining.jpg'
                        alt='Image showing red and black staining on a well platform'
                    />
                </Box>
            </Stack>
        </Box>
    );
}
