import type { LoginTypes, TournamentStatus } from '../domain/constants';
import { Match, Tournament } from '../domain/interfaces';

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
	rounds: number;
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
	win_reason: string | null;
	created_at: string;
}

export type FriendRequestRow = {
	request_id: number;
	sender_id: number;
	sender_username: string;
	sender_alias: string | null;
	receiver_id: number;
	receiver_username: string;
	receiver_alias: string | null;
	created_at: string;
}

export type FriendsRow = {
	user_id_1: number;
	user_id_1_username: string;
	user_id_1_alias: string | null;
	user_id_2: number;
	user_id_2_username: string;
	user_id_2_alias: string | null;
	created_at: string;
}

export type AdvanceTournamentOutcome =
	| {
		kind: 'generated';
		tournament: Tournament;
		round: number;
		matches: Match[];
		}
	| {
		kind: 'completed';
		tournament: Tournament;
		championId: number;
		}
	| {
		kind: 'noop';
		tournament: Tournament;
		reason: string;
		};
