'use client';

import { Stack, CircularProgress } from "@mui/material";
import { useState } from "react";
import EditProfileCard from "./EditProfileCard";
import ProfileCard from "./ProfileCard";
import UserActivityTabs from "@/views/UserProfile/UserActivityTabs";
import { useAuth, useRequireAuth } from "@/hooks/useAuth/useAuth";
import { useUsers } from "@/hooks/useUsers/useUsers";

export default function ProfilePage(): JSX.Element {
    const [editMode, setEditMode] = useState(false);

    const auth = useAuth()
    useRequireAuth();
    const {
        data: token,
        isLoading: tokenLoading,
        isError: tokenIsError,
        error: tokenError,
    } = auth.getAccessToken;

    const { getUser } = useUsers()

    const {
        data: user,
        isLoading: userLoading,
        isError: userIsError,
        error: userError,
    } = getUser(token?.userId)

    if (tokenLoading) {
        return (
            <Stack alignItems="center" mt={4}>
                <CircularProgress />
            </Stack>
        )
    }

    if (tokenIsError || !token) {
        return (
            <Stack alignItems="center" mt={4}>
                <CircularProgress />
            </Stack>
        );
    }

    if (userLoading) {
        return (
            <Stack alignItems='center' justifyContent='center'>
                <CircularProgress />
            </Stack>
        );
    }

    if (userIsError || !user || user === 'guest') {
        console.error(userError)
        throw new Error('Cannot show profile error loading user')
    }

    if (editMode) {
        return <EditProfileCard user={user} setEditMode={setEditMode} />;
    }

    return (
        <>
            <ProfileCard user={user} setEditMode={setEditMode} />
            <UserActivityTabs userId={user.id} showAddWell />
        </>
    );
}
