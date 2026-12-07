import { z } from 'zod';
import { UserSchema } from './user.model';

// A user plus activity counts, for admin listings. Action items count
// manual entries only; data events are logged automatically on every edit
export const UserSummarySchema = UserSchema.omit({ password: true }).extend({
    wellCount: z.number().int(),
    actionItemCount: z.number().int(),
});

export type UserSummary = z.infer<typeof UserSummarySchema>;

export const USER_SUMMARY_SORTS = ['joined', 'wells', 'actionItems'] as const;

export type UserSummarySort = typeof USER_SUMMARY_SORTS[number];

// Most active uploaders first
export const DEFAULT_USER_SUMMARY_SORT: UserSummarySort = 'wells';
