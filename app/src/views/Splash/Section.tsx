'use client';

import { Box, Stack } from '@mui/material';
import { ReactNode } from 'react';

const sectionStyle = {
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
};

type props = {
    title: ReactNode;
    texts: ReactNode[];
    imageConfig?: {
        imageUrl: string;
        imageSide: 'left' | 'right';
        imageAlt: string;
    };
    backgroundColor: string;
    maxTextWidth: string;
    textAlign?: 'center' | 'left' | 'right' | 'justify';
    imageBorderRadius?: string;
    appendage?: JSX.Element;
};

export default function Section({
    backgroundColor,
    title,
    texts,
    imageConfig,
    maxTextWidth,
    textAlign,
    imageBorderRadius,
    appendage,
}: props): JSX.Element {
    return (
        <Box sx={{ ...sectionStyle, backgroundColor }} px={{ xs: 2, sm: 3, md: 6 }}>
            {title}

            <Stack
                direction={{
                    xs: 'column-reverse',
                    xl: imageConfig?.imageSide === 'right' ? 'row-reverse' : 'row',
                }}
                alignItems='center'
                justifyContent='center'
                gap={{ xs: 4, xl: 6 }}
                width='100%'
                maxWidth='1400px'
            >
                <Box
                    sx={{
                        flex: 1,
                        maxWidth: { xs: '100%', xl: maxTextWidth },
                        minWidth: { xl: '480px' },
                    }}
                >
                    {texts.map((text, index) => (
                        <Box
                            key={index}
                            sx={{ textAlign: textAlign ?? 'justify' }}
                        >
                            {text}
                        </Box>
                    ))}
                </Box>

                {imageConfig && (
                    <Box
                        sx={{
                            flexShrink: 0,
                            maxWidth: { xs: '100%', xl: '540px' },
                            minWidth: { xl: '280px' },
                        }}
                    >
                        <img
                            style={{
                                maxWidth: '100%',
                                maxHeight: '44rem',
                                height: 'auto',
                                borderRadius: imageBorderRadius,
                                display: 'block',
                            }}
                            src={imageConfig.imageUrl}
                            alt={imageConfig.imageAlt}
                        />
                    </Box>
                )}
            </Stack>

            {appendage}
        </Box>
    );
}
