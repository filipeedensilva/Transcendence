import { TOURNAMENT_BRACKETS } from "../domain/constants";
import { Tournament, User } from "../domain/interfaces";
import { getDb } from "./db";
import { AdvanceTournamentOutcome } from "./types";
import { getMatchesByRound } from "./utilsMatches";
import { getTournamentByID, isRoundFinished, updateTournamentStatus } from "./utilsTournament";

export const generateRoundOneMatches = (tournamentId: number): void => {
	const tournament = getTournamentByID(tournamentId);
	if (!tournament) {
		throw new Error('Failed to fetch updated tournament');
	}
	const players: User[] = tournament.players;
	const playerIds: number[] = players.map((player) => player.user_id);
	const playerSize: number = playerIds.length;
	if (playerSize !== tournament.size) {
		throw new Error('Failed to fetch all tournament players');
	}
	// Copy playerIds
	const shuffled: number[] = [...playerIds];
	// Fisher-Yates shuffle algorithm
	for (let index = shuffled.length - 1; index > 0; --index) {
		// Generate random number between 0 and 1
		const randomIndex: number = Math.random();
		// Generate number from 0 to index (inclusive)
		const randomPlayer: number = Math.floor(randomIndex * (index + 1));
		// Modern swap (no temp needed)
		[shuffled[index], shuffled[randomPlayer]] = [shuffled[randomPlayer]!, shuffled[index]!];
	}

	const brackets = TOURNAMENT_BRACKETS[tournament.size];
	if (!brackets || !brackets.round1) {
		throw new Error(`No bracket configuration for size ${tournament.size}`);
	}
	// Insert matches into database
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO matches (tournament_id, player1_id, player2_id, round)
		VALUES (?, ?, ?, ?)
	`);

	const round1Pairs = brackets.round1;
	for (const [pos1, pos2] of round1Pairs) {
		const player1Id = shuffled[pos1];
		const player2Id = shuffled[pos2];
		if (player1Id === undefined || player2Id === undefined) {
			throw new Error(`Invalid bracket positions ${pos1}, ${pos2}`);
		}
		insertQuery.run(tournamentId, player1Id, player2Id, 1);
	}
}

export const generateNextRoundMatches = (tournamentId: number, currentRound: number): AdvanceTournamentOutcome => {
	const tournament = getTournamentByID(tournamentId);
	if (!tournament) {
		throw new Error(`Tournament with ID ${tournamentId} not found`);
	}
	if (currentRound <= 0 || currentRound > tournament.rounds) {
		throw new Error(`Invalid current round ${currentRound} for tournament size ${tournament.size}`);
	}

	// Idempotency: if next round already exists, do not regenerate
	const nextRound = currentRound + 1;
	const existingNext = getMatchesByRound(tournamentId, nextRound);
	if (existingNext.length > 0) {
		return { kind: 'noop', tournament, reason: `Round ${nextRound} already exists` };
	}

	const lastRoundMatches = getMatchesByRound(tournamentId, currentRound)
		.sort((a, b) => a.match_id - b.match_id);
	if (lastRoundMatches.length === 0) {
		throw new Error(`No matches found for round ${currentRound}`);
	}
	if (!isRoundFinished(lastRoundMatches)) {
		return { kind: 'noop', tournament, reason: `Round ${currentRound} not fully complete` };
	}
	const lastRoundWinners: number[] = lastRoundMatches
		.map(m => m.winner_id!);
	const bracket = TOURNAMENT_BRACKETS[tournament.size];
	const mapping = bracket[`round${nextRound}`];
	if (!mapping) {
		throw new Error(`No bracket configuration for next round ${nextRound} (size ${tournament.size})`);
	}
	// Insert matches into database
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO matches (tournament_id, player1_id, player2_id, round)
		VALUES (?, ?, ?, ?)
	`);

	const roundPairs = mapping;
	const tx = db.transaction(() => {
		for (const [pos1, pos2] of roundPairs) {
			const player1Id = lastRoundWinners[pos1];
			const player2Id = lastRoundWinners[pos2];
			if (player1Id === undefined || player2Id === undefined) {
				throw new Error(`Invalid bracket positions ${pos1}, ${pos2}`);
			}
			insertQuery.run(tournamentId, player1Id, player2Id, nextRound);
		}
	});

	try {
		tx();
	} catch (e: unknown) {
		throw e;
	}

	const created = getMatchesByRound(tournamentId, nextRound)
		.sort((a, b) => a.match_id - b.match_id);
	return {
		kind: 'generated',
		tournament: tournament,
		round: nextRound,
		matches: created
	}
}

export const finishTournament = (tournamentId: number, lastRound: number): AdvanceTournamentOutcome => {
	const tournament: Tournament | null = getTournamentByID(tournamentId);
	if (!tournament) {
		throw new Error(`Tournament with ID ${tournamentId} not found`);
	}
	updateTournamentStatus(tournamentId, 'closed');
	const updated = getTournamentByID(tournamentId);
	if (!updated) {
		throw new Error(`Tournament with ID ${tournamentId} not found after closing`);
	}
	const lastMatch = getMatchesByRound(tournamentId, lastRound);
	if (lastMatch.length !== 1) {
		throw new Error(`Expected exactly 1 match in final round ${lastRound}, found ${lastMatch.length}`);
	}
	const winner: number = lastMatch[0]?.winner_id ?? 0;
	if (winner === 0) {
		throw new Error(`Final match in round ${lastRound} has no winner`);
	}
	return { kind: 'completed', tournament: updated, championId: winner};
}
