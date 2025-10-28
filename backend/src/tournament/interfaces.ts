import { TournamentStatus } from "./constants";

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
	email: string | null;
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
