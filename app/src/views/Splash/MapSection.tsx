'use client';

import { Box, Stack } from '@mui/material';
import { ReactNode } from 'react';
import dynamic from 'next/dynamic';

const Map = dynamic(
    () => import('@/views/Map').then(mod => mod.default),
    { ssr: false }
);

type props = {
    title: ReactNode;
    texts: ReactNode[];
    backgroundColor: string;
    maxTextWidth: string;
    textAlign?: 'center' | 'left' | 'right' | 'justify';
};

export default function MapSection({
    backgroundColor,
    title,
    texts,
    maxTextWidth,
    textAlign,
}: props): JSX.Element {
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
                rowGap: '2.5rem',
                position: 'relative',
                backgroundColor,
                maxWidth: '100%',
            }}
            px={{ xs: 2, sm: 3, md: 6 }}
        >
            {title}

            <Stack
                direction={{ xs: 'column-reverse', xl: 'row' }}
                maxWidth='1400px'
                width='100%'
                alignItems='center'
                justifyContent='center'
                gap={{ xs: 4, xl: 6 }}
            >
                <Box maxWidth={{ xs: '100%', xl: maxTextWidth }}>
                    {texts.map((text, index) => (
                        <Box key={index} sx={{ textAlign: textAlign ?? 'justify' }}>
                            {text}
                        </Box>
                    ))}
                </Box>

                <Box
                    sx={{
                        height: { xs: '360px', md: '500px' },
                        maxWidth: '100%',
                        width: { xs: '100%', lg: '560px' },
                        flexShrink: 0,
                        position: 'relative',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
                    }}
                >
                    <img
                        src='/splashPage/interactive_map.png'
                        alt='Interactive map of Bangladesh'
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            height: '100%',
                            width: '100%',
                            objectFit: 'cover',
                            zIndex: 0,
                        }}
                    />
                    <Map
                        containerSx={{
                            height: '100%',
                            width: '100%',
                        }}
                        hideInterface={true}
                        disablePointerEvents={true}
                    />
                </Box>
            </Stack>
        </Box>
    );
}
