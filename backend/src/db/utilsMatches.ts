import { RunResult } from "better-sqlite3";
import { Match } from "../domain/interfaces";
import { getDb } from "./db";
import { MatchRow } from "./types";

// ============================================================================
// MAPPERS
// ============================================================================

// Mapper to convert DB row to domain Tournament
export const rowToMatch = (row: MatchRow): Match => ({
	match_id: row.match_id,
	player1_id: row.player1_id,
	player2_id: row.player2_id,
	tournament_id: row.tournament_id ?? null,
	round: row.round ?? null,
	winner_id: row.winner_id ?? null,
	score_p1: row.score_p1 ?? null,
	score_p2: row.score_p2 ?? null,
	win_reason: (row.win_reason as 'normal' | 'disconnect') ?? null,
	created_at: row.created_at,
});

// ============================================================================
// CREATE
// ============================================================================

export const createMatch = (
	player1Id: number,
	player2Id: number,
	tournament_id: number | null,
	round: number | null
): Match => {
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO matches (player1_id, player2_id, tournament_id, round)
		VALUES (?, ?, ?, ?)
	`);
	const result: RunResult = insertQuery.run(player1Id, player2Id, tournament_id, round);

	const selectQuery = db.prepare(`SELECT * FROM matches WHERE match_id = ?`);
	const createdMatch = selectQuery.get(result.lastInsertRowid) as MatchRow | undefined;
	if (!createdMatch) {
		throw new Error("Failed to create match");
	}

	const match: Match = rowToMatch(createdMatch);
	return match;
}

// ============================================================================
// READ
// ============================================================================

export const getMatchByID = (id: number): Match | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM matches WHERE match_id = ?`);
	const result = query.get(id) as MatchRow | undefined;
	if (!result) {
		return null;
	}
	const match: Match = rowToMatch(result);
	return match;
}

export const getAllMatches = (): Match[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT * FROM matches
		ORDER BY tournament_id ASC, round ASC, match_id ASC
	`);
	const result = query.all() as MatchRow[];
	const matches: Match[] = result.map(rowToMatch);
	return matches;
}

export const getMatchesByTournament = (tournamentID: number): Match[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT * FROM matches
		WHERE tournament_id = ?
		ORDER BY round ASC, match_id ASC
	`);
	const result = query.all(tournamentID) as MatchRow[];
	const matches = result.map(rowToMatch);
	return matches;
}

export const getMatchesByRound = (tournamentId: number, round: number): Match[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT * FROM matches
		WHERE tournament_id = ? AND round = ?
		ORDER BY match_id ASC
	`);
	const result = query.all(tournamentId, round) as MatchRow[];
	const matches = result.map(rowToMatch);
	return matches;
}

// ============================================================================
// UPDATE
// ============================================================================

export const updateMatchResult = (
    matchId: number,
    winnerId: number,
    scoreP1: number,
    scoreP2: number,
    winReason: 'normal' | 'disconnect' = 'normal'
): void => {
    const match: Match | null = getMatchByID(matchId);
    if (!match) {
        throw new Error(`Match with ID ${matchId} not found`);
    }
    const db = getDb();
    const updateQuery = db.prepare(`
        UPDATE matches
        SET winner_id = ?, score_p1 = ?, score_p2 = ?, win_reason = ?
        WHERE match_id = ?
    `);

    const result: RunResult = updateQuery.run(winnerId, scoreP1, scoreP2, winReason, matchId);
    
    if (result.changes === 0) {
        throw new Error(`Failed to update match result for match ID ${matchId}`);
    }
}

export const updateMatchScore = (
	matchId: number,
	scoreP1: number,
	scoreP2: number
): void => {
	const db = getDb();
	const updateQuery = db.prepare(`
		UPDATE matches
		SET score_p1 = ?, score_p2 = ?
		WHERE match_id = ?
	`);
	const result: RunResult = updateQuery.run(scoreP1, scoreP2, matchId);
	if (result.changes === 0) {
		// Podes optar por lançar erro ou apenas logar, dependendo da preferência
	}
}
