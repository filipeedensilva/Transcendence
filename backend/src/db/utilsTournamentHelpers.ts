import { TOURNAMENT_BRACKETS } from "../domain/constants";
import { User } from "../domain/interfaces";
import { getDb } from "./db";
import { getTournamentByID } from "./utilsTournament";

export const generateRoundOneMatches  = (tournamentId: number): void => {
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

