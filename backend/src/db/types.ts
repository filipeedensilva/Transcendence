import type { TournamentStatus } from '../domain/constants';

export type UserRow = {
	user_id: number;
	username: string;
	email: string;
	loginType: string;
	twoFASecret: string | null;
	twoFAEnabled: number;
	created_at: string;
}

export type TournamentRow = {
	tournament_id: number;
	name: string;
	status: TournamentStatus;
	max_players: number;
	rounds: number | null;
	created_at: string;
}
