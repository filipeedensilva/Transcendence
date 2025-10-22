export interface Tournament {
	tournament_id: number;
	name: string;
	status: 'open' | 'in_progress' | 'closed';
	max_players: number;
	rounds: number | null;
	players: User[] | null;
	created_at: string;
}

export interface User {
	user_id: number;
	username: string;
	email: string;
	alias: string | null;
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
