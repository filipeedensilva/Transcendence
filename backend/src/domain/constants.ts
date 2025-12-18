import type { CookieSerializeOptions } from "@fastify/cookie";

export const TOURNAMENT_STATUSES = ['open', 'in_progress', 'closed'] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

export const USER_ERRORS = ['username', 'email', 'password', 'unknown'] as const;
export type UserErrors = (typeof USER_ERRORS)[number];

export const VALIDATION_ERROR_CODES = ['credentials', 'loginType'] as const;
export type ValidationErrorCodes = (typeof VALIDATION_ERROR_CODES)[number];

export const FRIEND_ERROR_CODES = [
	'missingReceiver',
	'sameUsers',
	'alreadyExists',
	'missingRequest',
	'alreadyFriends',
	'missingFriends'
] as const;
export type FriendErrorCodes = (typeof FRIEND_ERROR_CODES)[number];

export const LOGIN_TYPES = ['password', 'google', '42'] as const;
export type LoginTypes = (typeof LOGIN_TYPES)[number];

// Tournament configuration for winner-stays-on format
export const VALID_TOURNAMENT_SIZES = [2, 4, 8, 16] as const;
export type ValidTournamentSize = (typeof VALID_TOURNAMENT_SIZES)[number];

export const TOURNAMENT_BRACKETS: Record<ValidTournamentSize, {
	[key: string]: [number, number][]
}> = {
	2: {
		round1: [[0, 1]]
	},
	4: {
		round1: [[0, 3], [1, 2]],
		round2: [[0, 1]]
	},
	8: {
		round1: [[0, 7], [3, 4], [1, 6], [2, 5]],
		round2: [[0, 1], [2, 3]],
		round3: [[0, 1]]
	},
	16: {
		round1: [[0, 15], [7, 8], [3, 12], [4, 11], [1, 14], [6, 9], [2, 13], [5, 10]],
		round2: [[0, 1], [2, 3], [4, 5], [6, 7]],
		round3: [[0, 1], [2, 3]],
		round4: [[0, 1]]
	}
}

export const jwtCookieOpts : CookieSerializeOptions = {
  path: "/",
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  maxAge: 60 * 60 * 24,
}
