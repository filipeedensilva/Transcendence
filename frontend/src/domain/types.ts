// Frontend types similar to backend
// TODO avoid duplication

export const LOGIN_TYPES = ['password', 'google', '42', 'guest'] as const;
export type LoginTypes = (typeof LOGIN_TYPES)[number];

export interface User {
	user_id: number;
	username: string;
	alias: string | null;
	email: string;
	password: string | null;
	loginType: LoginTypes;
	twoFASecret: string | null;
	twoFAEnabled: boolean;
	created_at: string;
}
