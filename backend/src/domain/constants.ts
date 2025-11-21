export const TOURNAMENT_STATUSES = ['open', 'in_progress', 'closed'] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

export const USER_ERRORS = ['username', 'email', 'password', 'unknown'] as const;
export type UserErrors = (typeof USER_ERRORS)[number];

export const VALIDATION_ERROR_CODES = ['credentials', 'loginType'] as const;
export type ValidationErrorCodes = (typeof VALIDATION_ERROR_CODES)[number];

export const LOGIN_TYPES = ['password', 'google', '42'] as const;
export type LoginTypes = (typeof LOGIN_TYPES)[number];
