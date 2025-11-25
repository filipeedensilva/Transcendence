import { LoginTypes, TournamentStatus, UserErrors } from "./constants";

export interface Tournament {
	tournament_id: number;
	name: string;
	status: TournamentStatus;
	max_players: number;
	rounds: number | null;
	players: User[];
	created_at: string;
}

export interface User {
	user_id: number;
	username: string;
	email: string;
	password: string | null;
	loginType: LoginTypes;
	twoFASecret: string | null;
	twoFAEnabled: boolean;
	alias: string[];
	created_at: string;
}

export interface UserAlias {
	alias_id: number;
	user_id: number;
	alias: string;
	created_at: string;
}

export interface Match {
	match_id: number;
	tournament_id: number;
	player1_id: number;
	player2_id: number;
	winner_id: number | null;
	score_p1: number | null;
	score_p2: number | null;
	round: number | null;
	is_bye: number;
	created_at: string;
}

export interface LoginRequest {
	email: string;
	password: string;
}

// export interface NewGoogleUserInfo {
// 	id: string;
// 	name: string;
// 	email: string;
// }

// export interface New42UserInfo {
// 	id: string;
// 	name: string;
// 	email: string;
// }

// export interface OAuthSignupParams {
// 	email: string;
// 	username: string;
// 	// oauthId: string;
// 	provider: 'google' | '42';
// }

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

export interface UserFullProfile {
  user: User;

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
