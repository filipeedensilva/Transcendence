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
// Types aligned with backend responses
export interface FriendRequest {
	request_id: number;
	sender_id: number;
	sender_username: string;
	sender_alias: string | null;
	receiver_id: number;
	receiver_username: string;
	receiver_alias: string | null;
	created_at: string;
}
export interface Friends {
	user_id_1: number;
	user_id_1_username: string;
	user_id_1_alias: string | null;
	user_id_2: number;
	user_id_2_username: string;
	user_id_2_alias: string | null;
	created_at: string;
}
