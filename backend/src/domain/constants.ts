export const TOURNAMENT_STATUSES = ['open', 'in_progress', 'closed'] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

export const USER_ERRORS = ['username', 'email', 'unknown'] as const;
export type UserErrors = (typeof USER_ERRORS)[number];
