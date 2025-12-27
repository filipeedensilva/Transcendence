import { FriendErrorCodes, LoginTypes, TournamentStatus, UserErrors, ValidTournamentSize } from "./constants";

export interface Tournament {
	tournament_id: number;
	name: string;
	status: TournamentStatus;
	size: ValidTournamentSize;
	rounds: number;
	players: User[];
	created_at: string;
}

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

export type SafeUser = {
	user_id: number;
	username: string;
	alias: string | null;
	email: string;
	loginType: string;
	twoFAEnabled: boolean;
	created_at: string;
};

export interface Match {
	match_id: number;
	player1_id: number;
	player2_id: number;
	tournament_id: number | null;
	round: number | null;
	winner_id: number | null;
	score_p1: number | null;
	score_p2: number | null;
	win_reason?: 'normal' | 'disconnect' | null;
	created_at: string;
}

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

export interface UserFriendRequests {
	sent: FriendRequest[];
	received: FriendRequest[];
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

export interface LoginRequest {
	email: string;
	password: string;
}

export interface PasswordSignupBody {
	username: string;
	email: string;
	password: string;
}

export interface OAuthSignupBody {
	username: string;
	email: string;
	provider: 'google' | '42';
}

export class UserCreationError extends Error {
	code: UserErrors;
	message: string;
	constructor(code: UserErrors, message: string) {
		super(message);
		this.code = code;
		this.name = 'UserCreationError';
		this.message =  message;
	}
}

export class FriendError extends Error {
	code: FriendErrorCodes;

	constructor(code: FriendErrorCodes) {
		super(code);
		this.code = code;
		this.name = 'FriendError';
	}
}

export interface UserFullProfile {
	user: SafeUser;

	tournaments: {
		tournament_id: number;
		name: string;
		created_at: string;
	}[];

	matches: {
		match_id: number;
		tournament_id: number;
		tournament_name: string | null;

		date: string;               // created_at
		opponent_username: string;
		opponent_alias?: string | null;

		result: 'W' | 'L';
		score_for: number;
		score_against: number;
	}[];
}
