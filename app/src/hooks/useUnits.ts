'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useUsers } from '@/hooks/useUsers/useUsers';

const UNITS_KEY = 'units';

export function useUnits() {
    const { data: token } = useAuth().getAccessToken
    const { getUser, updateUser } = useUsers()
    const { data: user } = getUser(token?.userId)

    const {
        error,
        isError,
        isPending,
        mutate: updateUserMutate,
        status,
    } = updateUser()

    const [units, setUnitsState] = useState<'meters' | 'feet'>(() => {
        if (typeof window === 'undefined') return 'feet';
        const stored = localStorage.getItem(UNITS_KEY) || 'feet';
        return stored === 'meters' ? 'meters' : 'feet';
    });

    useEffect(() => {
        const stored = localStorage.getItem(UNITS_KEY);
        if (stored && stored !== units) {
            setUnitsState(stored === 'meters' ? 'meters' : 'feet');
        }
    }, []);

    // The account setting is the source of truth when logged in
    const accountUnits = user && user !== 'guest' ? user.units : undefined;

    useEffect(() => {
        if (accountUnits && accountUnits !== units) {
            localStorage.setItem(UNITS_KEY, accountUnits);
            setUnitsState(accountUnits);
        }
    }, [accountUnits]);

    function getUnits() {
        return units
    }

    async function setUnits(newUnits: 'meters' | 'feet') {
        localStorage.setItem(UNITS_KEY, newUnits);
        setUnitsState(newUnits);

        if (token) {
            updateUserMutate({
                userId: token.userId,
                updates: { units: newUnits },
            })
        }
    }

    return {
        error,
        getUnits,
        isError,
        isPending,
        setUnits,
        status,
        units,
    };
}
