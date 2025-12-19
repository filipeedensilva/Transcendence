import { getDb } from './db';
import type { RunResult } from 'better-sqlite3';
import { AdvanceTournamentOutcome, TournamentRow, UserRow } from './types';
import { Match, Tournament, User } from '../domain/interfaces';
import { ValidTournamentSize, VALID_TOURNAMENT_SIZES, TournamentStatus } from '../domain/constants';
import { getUserByID, rowToUser } from './utilsUser';
import { finishTournament, generateNextRoundMatches, generateRoundOneMatches } from './utilsTournamentHelpers';
import { getMatchesByTournament } from './utilsMatches';

// ============================================================================
// MAPPERS
// ============================================================================

// Mapper to convert DB row to domain Tournament
export const rowToTournament = (row: TournamentRow, players: User[] = []): Tournament => ({
	tournament_id: row.tournament_id,
	name: row.name,
	status: row.status,
	size: row.size as ValidTournamentSize,
	rounds: row.rounds ?? null,
	players: players,
	created_at: row.created_at,
});

// ============================================================================
// VALIDATION
// ============================================================================

// Helper function to validate tournament size
export const isValidTournamentSize = (size: number): size is ValidTournamentSize => {
	return VALID_TOURNAMENT_SIZES.includes(size as ValidTournamentSize);
};

// Might be useful for UI logic (e.g. button disable logic)
export const canStartTournament = (tournamentId: number): boolean => {
	const tournament: Tournament | null = getTournamentByID(tournamentId);
	if (!tournament) {
		return false;
	}
	if (tournament.status !== 'open') {
		return false;
	}
	const playerCount = getTournamentPlayerCount(tournamentId);
	return playerCount === tournament.size;
}

export const isRoundFinished = (roundMatches: Match[]): boolean => {
	if (roundMatches.length === 0) {
		return false;
	}
	if (roundMatches.some(match => !match.winner_id)) {
		return false;
	}
	return true;
}

// ============================================================================
// CREATE
// ============================================================================

export const createTournament = (name: string, size: ValidTournamentSize): Tournament => {
	if (!isValidTournamentSize(size)) {
		throw new Error(`Invalid tournament size. Must be 2, 4, 8 or 16 players, got ${size}`);
	}

	// Calculate number of rounds for single-elimination bracket
	const rounds: number = Math.log2(size);

	const db = getDb();
	const query = db.prepare(`
		INSERT INTO tournaments (name, size, rounds)
		VALUES (?, ?, ?)
	`);
	const result: RunResult = query.run(name, size, rounds);
	const selectQuery = db.prepare(`SELECT * FROM tournaments WHERE tournament_id = ?`);
	const createdTournament = selectQuery.get(Number(result.lastInsertRowid)) as TournamentRow | undefined;
	if (!createdTournament) {
		throw new Error('Failed to fetch created tournament');
	}
	return rowToTournament(createdTournament);
}

export const addUserToTournament = (tournamentId: number, userId: number): User => {
	const tournament: Tournament | null = getTournamentByID(tournamentId);
	if (!tournament) {
		throw new Error(`Tournament with ID ${tournamentId} not found`);
	}
	const user: User | null = getUserByID(userId);
	if (!user) {
		throw new Error(`User with ID ${userId} not found`);
	}
	if (tournament.status !== 'open') {
		throw new Error(`Cannot join tournament: tournament is ${tournament.status}`);
	}
	const playerCount: number = getTournamentPlayerCount(tournamentId);
	if (playerCount >= tournament.size) {
		throw new Error(`Cannot join tournament: already has ${playerCount}/${tournament.size} players`);
	}
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO tournament_players (tournament_id, player_id)
		VALUES (?, ?)
	`);
	try {
		insertQuery.run(tournamentId, userId);

		const selectQuery = db.prepare(`
			SELECT u.user_id, u.username, u.email, u.loginType, u.twoFAEnabled, u.created_at
			FROM tournament_players tp
			INNER JOIN users u ON u.user_id = tp.player_id
			WHERE tp.tournament_id = ?
			AND tp.player_id = ?
		`);

		const addedUser = selectQuery.get(tournamentId, userId) as UserRow | undefined;
		if (!addedUser) {
			throw new Error('Failed to fetch added tournament user');
		}
		const tournamentUser: User = rowToUser(addedUser);
		return tournamentUser;
	} catch (error: unknown) {
		const err = error as { code?: string; message?: string };
		const errorCode: string = String(err?.code ?? '');
		const errorMessage: string = String(err?.message ?? '');

		if (errorCode.startsWith('SQLITE_CONSTRAINT')) {
			if (errorMessage.includes('tournament_players')) {
				throw new Error(`User ${user.username} (ID ${userId}) is already in this tournament`);
			}
			if (errorMessage.includes('FOREIGN KEY')) {
				throw new Error('Invalid tournament or user ID');
			}
		}
		throw error;
	}
}

// ============================================================================
// READ
// ============================================================================

export const getTournamentByID = (tournamentId: number): Tournament | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM tournaments WHERE tournament_id = ?`);
	const result = query.get(tournamentId) as TournamentRow | undefined;
	if (!result) {
		return null;
	}
	const tournamentPlayers: User[] = getTournamentUsers(result.tournament_id);
	return rowToTournament(result, tournamentPlayers);
}

export const getTournamentByName = (name: string): Tournament | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM tournaments WHERE name = ?`);
	const result = query.get(name) as TournamentRow | undefined;
	if (!result) {
		return null;
	}
	const tournamentPlayers: User[] = getTournamentUsers(result.tournament_id);
	return rowToTournament(result, tournamentPlayers);
}

export const getAllTournaments = (): Tournament[] => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM tournaments`);
	const result = query.all() as TournamentRow[];

	const tournaments: Tournament[] = result.map((row: TournamentRow) => {
		const tournamentPlayers: User[] = getTournamentUsers(row.tournament_id);
		return rowToTournament(row, tournamentPlayers);
	});
	return tournaments;
}

export const getTournamentUsers = (tournamentId: number): User[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT u.user_id, u.username, u.alias, u.email, u.loginType, u.twoFAEnabled, u.created_at
		FROM tournament_players tp
		INNER JOIN users u ON u.user_id = tp.player_id
		WHERE tp.tournament_id = ?
		ORDER BY tp.player_id ASC
	`);
	const result = query.all(tournamentId) as UserRow[];
	const tournamentUsers: User[] = result.map(rowToUser);
	return tournamentUsers;
}

export const getTournamentPlayerCount = (tournamentId: number): number => {
	const db = getDb();
	const query = db.prepare(`
		SELECT COUNT(*) as count
		FROM tournament_players
		WHERE tournament_id = ?
	`);
	const result = query.get(tournamentId) as { count: number } | undefined;
	return result?.count ?? 0;
}

// ============================================================================
// UPDATE
// ============================================================================

export const updateTournamentStatus = (tournamentId: number, status: TournamentStatus): void => {
	const db = getDb();
	const query = db.prepare(`
		UPDATE tournaments
		SET status = ?
		WHERE tournament_id = ?
	`);
	const result: RunResult = query.run(status, tournamentId);
	if (result.changes === 0) {
		throw new Error('Tournament not found or status unchanged');
	}
}

export const startTournament = (tournamentId: number): Tournament => {
	const tournament: Tournament | null = getTournamentByID(tournamentId);

	if (!tournament) {
		throw new Error(`Tournament with ID ${tournamentId} not found`);
	}

	if (tournament.status !== 'open') {
		throw new Error(`Cannot start tournament: tournament is ${tournament.status}`);
	}

	const playerCount = getTournamentPlayerCount(tournamentId);
	if (playerCount !== tournament.size) {
		throw new Error(`Cannot start tournament: needs exactly ${tournament.size} players (currently has ${playerCount})`);
	}

	// Update status to in_progress
	updateTournamentStatus(tournamentId, 'in_progress');

	try {
		generateRoundOneMatches(tournamentId);
	} catch (error) {
		// Rollback status if match generation fails
		updateTournamentStatus(tournamentId, 'open');
		throw error;
	}

	// Fetch and return updated tournament
	const updatedTournament: Tournament | null = getTournamentByID(tournamentId);
	if (!updatedTournament) {
		throw new Error('Failed to fetch updated tournament');
	}

	return updatedTournament;
}

export const advanceTournament = (tournamentId: number): AdvanceTournamentOutcome => {
	const tournament: Tournament | null = getTournamentByID(tournamentId);

	if (!tournament) {
		throw new Error(`Tournament with ID ${tournamentId} not found`);
	}
	if (tournament.status !== 'in_progress') {
		return { kind: 'noop', tournament, reason: `Status is ${tournament.status}` };
	}
	const allMatches: Match[] = getMatchesByTournament(tournamentId);
	if (allMatches.length === 0) {
		throw new Error('No matches found; round one should have been generated already');
	}
	let currentRound = 0;
	for (const match of allMatches) {
		const round = match.round ?? 0;
		if (round > currentRound) {
			currentRound = round;
		}
	}
	const numberOfRounds: number = tournament.rounds;
	if (currentRound === numberOfRounds) {
		return finishTournament(tournamentId, currentRound);
	}
	return generateNextRoundMatches(tournamentId, currentRound);
}

// ============================================================================
// DELETE
// ============================================================================

export const removeUserFromTournament = (tournamentId: number, userId: number): void => {
	const tournament: Tournament | null = getTournamentByID(tournamentId);
	if (!tournament) {
		throw new Error(`Tournament with ID ${tournamentId} not found`);
	}
	if (tournament.status !== 'open') {
		throw new Error(`Cannot remove player: tournament is ${tournament.status}`);
	}

	const db = getDb();
	const query = db.prepare(`
		DELETE FROM tournament_players
		WHERE tournament_id = ? AND player_id = ?
	`);
	const result: RunResult = query.run(tournamentId, userId);

	if (result.changes === 0) {
		throw new Error(`User with ID ${userId} is not in this tournament`);
	}
}

// Note: Not implementing delete functions for tournaments/matches
// Tournaments are historical records - consider soft deletes or anonymization
// for GDPR compliance while maintaining tournament history integrity
