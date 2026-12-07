'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth/useAuth';
import { useUsers } from '@/hooks/useUsers/useUsers';

const LANGUAGE_KEY = 'language';

export function useLanguage() {
    const { data: token } = useAuth().getAccessToken
    const { updateUser } = useUsers()

    const {
        error,
        isError,
        isPending,
        mutate: updateUserMutate,
        status,
    } = updateUser()

    const [language, setLanguageState] = useState<'bengali' | 'english'>(() => {
        if (typeof window === 'undefined') return 'bengali';
        const stored = localStorage.getItem(LANGUAGE_KEY) || 'bengali'
        return stored === 'bengali' ? 'bengali' : 'english'
    })

    useEffect(() => {
        const stored = localStorage.getItem(LANGUAGE_KEY);
        document.body.className = language;
        if (stored && stored !== language) {
            setLanguageState(stored === 'english' ? 'english' : 'bengali');
        }
    }, []);

    async function setLanguage(newLanguage: 'english' | 'bengali') {
        localStorage.setItem(LANGUAGE_KEY, newLanguage)
        setLanguageState(newLanguage)
        document.body.className = newLanguage;

        if (token) {
            updateUserMutate({
                userId: token.userId,
                updates: { language: newLanguage },
            })
        }
    }

    return {
        error,
        isError,
        isPending,
        setLanguage,
        status,
        language,
    };
}
