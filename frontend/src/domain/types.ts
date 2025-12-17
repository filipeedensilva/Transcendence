// Frontend types similar to backend
// TODO avoid duplication

export const LOGIN_TYPES = ['password', 'google', '42', 'guest'] as const;
export type LoginTypes = (typeof LOGIN_TYPES)[number];

export const DEFAULT_AVATAR = 'https://api.dicebear.com/9.x/pixel-art/svg?seed=ft_user';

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
	friend_id: number;
	friend_username: string;
	friend_alias: string | null;
	online: boolean;
	lastSeen: string | null;
}
