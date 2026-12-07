'use client';

import {
    Alert,
    Button,
    CircularProgress,
    Divider,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { useUnits } from '@/hooks/useUnits';
import TranslatableText from '@/components/TranslatableText';
import PageCard from '@/components/PageCard';
import { User, LanguageSchema, UnitsSchema } from '@/models';
import { useUsers } from '@/hooks/useUsers/useUsers';

interface Props {
    user: User;
    setEditMode: (editMode: boolean) => void;
}

export default function EditProfileCard({ user, setEditMode }: Props): JSX.Element {
    const [name, setName] = useState(user.name);
    const { language, setLanguage } = useLanguage();
    const { units, setUnits } = useUnits();

    // Snapshot values at mount — used to detect unsaved changes
    const [savedName] = useState(user.name);
    const [savedLanguage] = useState(language);
    const [savedUnits] = useState(units);

    const hasChanges = name !== savedName || language !== savedLanguage || units !== savedUnits;

    const { updateUser } = useUsers();
    const mutation = updateUser();
    const isPending = mutation.isPending;

    async function handleSave() {
        const selectedLanguage = LanguageSchema.parse(language);
        const selectedUnits = UnitsSchema.parse(units);

        mutation.mutate(
            { userId: user.id, updates: { name, language: selectedLanguage, units: selectedUnits } },
            {
                onSuccess: () => {
                    setLanguage(selectedLanguage);
                    setUnits(selectedUnits);
                    setEditMode(false);
                },
            },
        );
    }

    return (
        <>
            <TranslatableText
                width='100%'
                textAlign='center'
                variant='h4'
                mb='1.5rem'
                english='Settings'
                bengali='সেটিংস'
            />

            <Button
                variant='outlined'
                startIcon={<ArrowBackIcon />}
                sx={{ alignSelf: 'start' }}
                onClick={() => setEditMode(false)}
                disabled={isPending}
            >
                <TranslatableText variant='body1' english='Return' bengali='ফিরে যান' />
            </Button>

            <PageCard gap='0' sx={{ px: 3, py: 2 }}>
                <SettingRow english='Display Name' bengali='প্রদর্শনী নাম'>
                    <TextField
                        fullWidth
                        size='small'
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={isPending}
                    />
                </SettingRow>

                <Divider sx={{ my: 2 }} />

                <SettingRow english='Language' bengali='ভাষা'>
                    <ToggleButtonGroup
                        value={language}
                        exclusive
                        onChange={(_, v) => { if (v) setLanguage(LanguageSchema.parse(v)); }}
                        disabled={isPending}
                        size='small'
                    >
                        <ToggleButton value='english'>English</ToggleButton>
                        <ToggleButton value='bengali'>বাংলা</ToggleButton>
                    </ToggleButtonGroup>
                </SettingRow>

                <Divider sx={{ my: 2 }} />

                <SettingRow english='Units' bengali='একক'>
                    <ToggleButtonGroup
                        value={units}
                        exclusive
                        onChange={(_, v) => { if (v) setUnits(UnitsSchema.parse(v)); }}
                        disabled={isPending}
                        size='small'
                    >
                        <ToggleButton value='feet'>
                            <TranslatableText variant='body2' english='Feet' bengali='ফুট' />
                        </ToggleButton>
                        <ToggleButton value='meters'>
                            <TranslatableText variant='body2' english='Meters' bengali='মিটার' />
                        </ToggleButton>
                    </ToggleButtonGroup>
                </SettingRow>

                {mutation.isError && (
                    <>
                        <Divider sx={{ my: 2 }} />
                        <Alert severity='error' sx={{ width: '100%' }}>
                            <TranslatableText
                                variant='body2'
                                english='Failed to save settings. Please try again.'
                                bengali='সেটিংস সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
                            />
                        </Alert>
                    </>
                )}

                <Divider sx={{ my: 2 }} />

                <Button
                    fullWidth
                    variant='contained'
                    onClick={handleSave}
                    disabled={!hasChanges || isPending}
                    startIcon={isPending ? <CircularProgress size={16} color='inherit' /> : undefined}
                >
                    <TranslatableText
                        variant='body1'
                        english={isPending ? 'Saving…' : 'Save Changes'}
                        bengali={isPending ? 'সংরক্ষণ হচ্ছে…' : 'পরিবর্তন সংরক্ষণ করুন'}
                    />
                </Button>
            </PageCard>
        </>
    );
}

function SettingRow({ english, bengali, children }: { english: string; bengali: string; children: React.ReactNode }) {
    return (
        <Stack direction='row' alignItems='center' justifyContent='space-between' width='100%' gap={2}>
            <TranslatableText variant='body2' color='text.secondary' fontWeight={500} sx={{ minWidth: 100 }} english={english} bengali={bengali} />
            {children}
        </Stack>
    );
}
