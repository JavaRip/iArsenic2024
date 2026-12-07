'use client';

import { Button, Snackbar } from '@mui/material';
import ShareIcon from '@mui/icons-material/Share';
import { useState } from 'react';
import TranslatableText from '@/components/TranslatableText';

interface Props {
    fullWidth?: boolean
}

export default function ShareSelectionButton({ fullWidth = false }: Props) {
    const [status, setStatus] = useState<'copied' | 'failed' | null>(null);

    async function copyLink() {
        // Share the filters only; whoever opens the link starts on page 1
        const url = new URL(window.location.href);
        url.searchParams.delete('page');

        try {
            await navigator.clipboard.writeText(url.toString());
            setStatus('copied');
        } catch {
            setStatus('failed');
        }
    }

    return (
        <>
            <Button
                variant='outlined'
                size='small'
                fullWidth={fullWidth}
                startIcon={<ShareIcon />}
                onClick={copyLink}
            >
                <TranslatableText
                    variant='body2'
                    english='Share Selection'
                    bengali='নির্বাচন শেয়ার করুন'
                />
            </Button>

            <Snackbar
                open={status !== null}
                autoHideDuration={3000}
                onClose={() => setStatus(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                message={
                    status === 'failed' ? (
                        <TranslatableText
                            variant='body2'
                            english='Could not copy link'
                            bengali='লিঙ্ক কপি করা যায়নি'
                        />
                    ) : (
                        <TranslatableText
                            variant='body2'
                            english='Link copied'
                            bengali='লিঙ্ক কপি হয়েছে'
                        />
                    )
                }
            />
        </>
    );
}
