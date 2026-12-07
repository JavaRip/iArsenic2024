'use client';

import { User, UserSchema } from '@/models';

export default async function getUserByEmail(email: string): Promise<User> {
    const res = await fetch(`/api/v1/users?email=${encodeURIComponent(email)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) throw new Error('Failed to fetch user by email');

    const data = await res.json();

    return UserSchema.parse({
        ...data.user,
        createdAt: new Date(data.user.createdAt),
    });
}
