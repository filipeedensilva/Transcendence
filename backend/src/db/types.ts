import type { LoginTypes, TournamentStatus } from '../domain/constants';

export type UserRow = {
	user_id: number;
	username: string;
	alias: string | null;
	email: string;
	loginType: LoginTypes;
	password: string | null;
	twoFASecret: string | null;
	twoFAEnabled: number;
	created_at: string;
}

export type TournamentRow = {
	tournament_id: number;
	name: string;
	status: TournamentStatus;
	size: number;
	rounds: number | null;
	created_at: string;
}

export type MatchRow = {
	match_id: number;
	tournament_id: number;
	player1_id: number;
	player2_id: number;
	winner_id: number | null;
	score_p1: number | null;
	score_p2: number | null;
	round: number | null;
	created_at: string;
}

export type AliasRow = {
	alias_id: number;
	user_id: number;
	alias: string;
	created_at: string;
}
