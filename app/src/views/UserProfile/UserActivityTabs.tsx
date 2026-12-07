'use client';

import { Button, Tab, Tabs } from '@mui/material';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import TranslatableText from '@/components/TranslatableText';
import { useWells } from '@/hooks/useWells/useWells';
import WellsBrowser from '@/views/WellsExplorer/WellsBrowser';
import ActionItemsBrowser from '@/views/ActionItems/ActionItemsBrowser';

type ActivityTab = 'wells' | 'action-items';

interface Props {
    userId: string
    // Shown on your own profile so new wells can be started from there
    showAddWell?: boolean
}

// Wells / Action Items tabs shared by /profile and /user/[id]
export default function UserActivityTabs({ userId, showAddWell = false }: Props): JSX.Element {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const { createWell } = useWells();
    const createWellMutation = createWell();

    // Tab lives in the URL so it can be shared; other params (the wells
    // filters) are kept so switching tabs doesn't reset them
    const tab: ActivityTab = searchParams.get('tab') === 'action-items' ? 'action-items' : 'wells';

    function setTab(newTab: ActivityTab) {
        const next = new URLSearchParams(searchParams.toString());
        if (newTab === 'wells') next.delete('tab');
        else next.set('tab', newTab);
        const query = next.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }

    async function addWell() {
        const newWell = await createWellMutation.mutateAsync(undefined);
        router.push(`/well/${newWell.id}/region`);
    }

    return (
        <>
            <Tabs
                value={tab}
                onChange={(_, value: ActivityTab) => setTab(value)}
                variant='fullWidth'
                sx={{ width: '100%', mt: 3, mb: 2, borderBottom: 1, borderColor: 'divider' }}
            >
                <Tab
                    value='wells'
                    label={<TranslatableText variant='body1' english='Wells' bengali='কূপ' />}
                />
                <Tab
                    value='action-items'
                    label={<TranslatableText variant='body1' english='Action Items' bengali='কার্যক্রম' />}
                />
            </Tabs>

            {tab === 'wells' && showAddWell && (
                <Button
                    onClick={addWell}
                    disabled={createWellMutation.isPending}
                    variant='contained'
                    sx={{ mb: 2 }}
                >
                    <TranslatableText variant='body1' english='Add Well' bengali='কূপ যোগ করুন' />
                </Button>
            )}

            {tab === 'wells'
                ? <WellsBrowser uploaderId={userId} showMapView />
                : <ActionItemsBrowser userId={userId} />}
        </>
    );
}
