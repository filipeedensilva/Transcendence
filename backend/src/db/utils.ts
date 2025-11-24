import { getDb } from './db';
import type { RunResult } from 'better-sqlite3';
import { TournamentRow, UserRow } from './types';
import { Tournament, User, UserCreationError } from '../domain/interfaces';
import { LoginTypes } from '../domain/constants';
import { genSalt, hash } from "bcrypt-ts";

const MAX_PLAYERS: number = 10;

// Small mapper to convert DB row to domain User
const rowToUser = (row: UserRow): User => ({
	user_id: row.user_id,
	username: row.username,
	email: row.email,
	password: row.password ?? null,
	loginType: row.loginType,
	twoFASecret: row.twoFASecret ?? null,
	twoFAEnabled: Boolean(row.twoFAEnabled),
	alias: [],
	created_at: row.created_at,
});

export const createTournament = (name: string): Tournament => {
	const db = getDb();
	const query = db.prepare(`
		INSERT INTO tournaments (name, max_players)
		VALUES (?, ?)
	`);
	const result: RunResult = query.run(name, MAX_PLAYERS);
	const selectQuery = db.prepare(`SELECT * FROM tournaments WHERE tournament_id = ?`);
	const created = selectQuery.get(Number(result.lastInsertRowid)) as TournamentRow | undefined;
	if (!created) {
		throw new Error('Failed to fetch created tournament');
	}
	// const tournamentPlayers: User[] = getTournamentUsers(created.tournament_id);
	const tournament: Tournament = {
		tournament_id: created.tournament_id,
		name: created.name,
		status: created.status,
		max_players: created.max_players,
		rounds: created.rounds ?? null,
		players: [],
		created_at: created.created_at
	}
	return tournament;
}

export const createUser = (
	username: string,
	email: string,
	password: string | null,
	loginType: LoginTypes
): User => {
	if (loginType == 'password' && !password) {
		throw new UserCreationError('password', 'missing password');
	}
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO users (username, email, password, loginType) VALUES (?, ?, ?, ?)
	`);
	try {
		const result: RunResult = insertQuery.run(username, email, password, loginType);
		const selectQuery = db.prepare(`SELECT * FROM users WHERE user_id = ?`);
		const createdUser = selectQuery.get(Number(result.lastInsertRowid)) as UserRow | undefined;
		if (!createdUser) {
			throw new Error('Failed to fetch created user');
		}
		const user: User = rowToUser(createdUser);
		return user;
	} catch (error: unknown) {
		const err = error as { code?: string; message?: string };
		const errorCode: string = String(err?.code ?? '');
		const errorMessage: string = String(err?.message ?? '');
		// console.log("DEBUG");
		// console.log(errorCode);
		// console.log(errorMessage);
		if (errorCode === 'SQLITE_CONSTRAINT_UNIQUE') {
			if (errorMessage.includes("users.username")) {
				throw new UserCreationError('username', 'already exists');
			} else if (errorMessage.includes("users.email")) {
				throw new UserCreationError('email', 'already exists');
			} else {
				throw new UserCreationError('unknown', 'unexpected error');
			}
		}
		throw error;
	}
}

export const addUserToTournament = (tournamentId: number, userId: number): User => {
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
				throw new Error('User already in tournament');
			}
			if (errorMessage.includes('FOREIGN KEY')) {
				throw new Error('Invalid tournament or user ID');
			}
		}
		throw error;
	}
}

export const getTournamentByName = (name: string): Tournament | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM tournaments WHERE name = ?`);
	const result = query.get(name) as TournamentRow | undefined;
	if (!result) {
		return null;
	}
	const tournamentPlayers: User[] = getTournamentUsers(result.tournament_id);
	const tournament: Tournament = {
		tournament_id: result.tournament_id,
		name: result.name,
		status: result.status,
		max_players: result.max_players,
		rounds: result.rounds ?? null,
		players: tournamentPlayers,
		created_at: result.created_at
	}
	return tournament;
}

export const getTournamentByID = (id: number): Tournament | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM tournaments WHERE tournament_id = ?`);
	const result = query.get(id) as TournamentRow | undefined;
	if (!result) {
		return null;
	}
	const tournamentPlayers: User[] = getTournamentUsers(result.tournament_id);
	const tournament: Tournament = {
		tournament_id: result.tournament_id,
		name: result.name,
		status: result.status,
		max_players: result.max_players,
		rounds: result.rounds ?? null,
		players: tournamentPlayers,
		created_at: result.created_at
	}
	return tournament;
}

export const getAllTournaments = (): Tournament[] => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM tournaments`);
	const result = query.all() as TournamentRow[];

	const tournaments: Tournament[] = result.map((row: TournamentRow) => {
		const tournamentPlayers: User[] = getTournamentUsers(row.tournament_id);

		const tournament: Tournament = {
			tournament_id: row.tournament_id,
			name: row.name,
			status: row.status,
			max_players: row.max_players,
			rounds: row.rounds ?? null,
			players: tournamentPlayers,
			created_at: row.created_at
		}

		return tournament;
	});
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return tournaments;
}

export const getUserByUsername = (username: string): User | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM users WHERE username = ?`);
	const result = query.get(username) as UserRow | undefined;

	if (!result) {
		return null;
	}
	const user: User = rowToUser(result);
	return user;
}

export const getUserByEmail = (email: string): User | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM users WHERE email = ?`);
	const result = query.get(email) as UserRow | undefined;

	if (!result) {
		return null;
	}
	const user: User = rowToUser(result);
	return user;
}

export const getUserByID = (id: number): User | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM users WHERE user_id = ?`);
	const result = query.get(id) as UserRow | undefined;

	if (!result) {
		return null;
	}
	const user: User = rowToUser(result);
	return user;
}

export const getAllUsers = (): User[] => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM users`);
	const result = query.all() as UserRow[];
	const users: User[] = result.map(rowToUser);
	return users;
}

export const getTournamentUsers = (tournamentId: number): User[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT u.user_id, u.username, u.email, u.loginType, u.twoFAEnabled, u.created_at
		FROM tournament_players tp
		INNER JOIN users u ON u.user_id = tp.player_id
		WHERE tp.tournament_id = ?
	`);
	const result = query.all(tournamentId) as UserRow[];
	const tournamentUsers: User[] = result.map(rowToUser);
	return tournamentUsers;
}

export const testDatabase = async (): Promise<void> => {
	const db = getDb();
	console.log("=== DB TESTS ===");

	console.log("db: ", db);
	const tournamentName = "Championship";
	const userNames = ["Queijo", "Margarida", "Pouya", "Filipe", "Bob"];

	// Create tournament
	try {
		const tournament = createTournament(tournamentName);
		console.log("Created tournament: ", tournament);
	} catch (err) {
		console.log("Tournament already exists: ", tournamentName);
	}

	// Create tournament 2
	try {
		const tournament = createTournament("Championship2");
		console.log("Created tournament: ", tournament);
	} catch (err) {
		console.log(err);
	}

	// Create users
	let i = 0;
	for (const name of userNames) {
		i++;
		const email = 'email' + i + '@test.com';
		try {
			const password = 'stupidPassword';
			const saltRounds: number = 10;
			const salt = await genSalt(saltRounds);
			const securePassword = await hash(password, salt);
			const user = createUser(name, email, securePassword, 'password');
			console.log("Created user: ", user);
		} catch (err) {
			if (err instanceof UserCreationError) {
				console.log(`[UserCreationError:${err.code}] ${name} -> ${err.message}`);
			} else if (err instanceof Error) {
				console.error(`Unexpected error creating user ${name}:`, err.message);
			} else {
				console.error(`Unknown error creating user ${name}:`, err);
			}
		}
	}

	// try {
	// 	const testUser: User = createUser("F3K", "filipeedensilva@gmail.com", null, 'password');
	// 	console.log(testUser);
	// }
	// catch (error) {
	// 	if (error instanceof UserCreationError) {
	// 		console.log(`[UserCreationError:${error.code}] F3K -> ${error.message}`);
	// 	} else if (error instanceof Error) {
	// 		console.error('Unexpected error creating user F3K:', error.message);
	// 	} else {
	// 		console.error('Unknown error creating user F3K:', error);
	// 	}
	// }

	// try {
	// 	const testUser2: User = createUser("Queijoo", "jqueijo-@student.42lisboa.com", null, '42');
	// 	console.log(testUser2);
	// }
	// catch (error) {
	// 	if (error instanceof UserCreationError) {
	// 		console.log(`[UserCreationError:${error.code}] Queijoo -> ${error.message}`);
	// 	} else if (error instanceof Error) {
	// 		console.error('Unexpected error creating user Queijoo:', error.message);
	// 	} else {
	// 		console.error('Unknown error creating user Queijoo:', error);
	// 	}
	// }

	try {
		const testUser3: User = createUser("jqueijo-", "joaoluisso@gmail.com", null, 'google');
		console.log(testUser3);
	}
	catch (error) {
		if (error instanceof UserCreationError) {
			console.log(`[UserCreationError:${error.code}] Queijooo -> ${error.message}`);
		} else if (error instanceof Error) {
			console.error('Unexpected error creating user Queijooo:', error.message);
		} else {
			console.error('Unknown error creating user Queijooo:', error);
		}
	}

	// try {
	// 	const testUser3: User = createUser("feden-pe", "feden-pe@student.42lisboa.com", null, '42');
	// 	console.log(testUser3);
	// }
	// catch (error) {
	// 	if (error instanceof UserCreationError) {
	// 		console.log(`[UserCreationError:${error.code}] Queijooo -> ${error.message}`);
	// 	} else if (error instanceof Error) {
	// 		console.error('Unexpected error creating user Queijooo:', error.message);
	// 	} else {
	// 		console.error('Unknown error creating user Queijooo:', error);
	// 	}
	// }

	// Add users to tournament
	const tournament = getTournamentByName(tournamentName);
	if (tournament) {
		console.log(`Adding users to tournament ${tournamentName}...`);
		userNames.forEach(name => {
			const user = getUserByUsername(name);
			if (user) {
				try {
					addUserToTournament(tournament.tournament_id, user.user_id);
					console.log(`  - Added ${name} to ${tournamentName}`);
				} catch (err) {
					if (err instanceof Error) {
						console.log(`  - Could not add ${name}: ${err.message}`);
					} else {
						console.error(`  - Unknown error adding ${name} to ${tournamentName}:`, err);
					}
				}
			}
		});
	}

	// Print tournament with users
	const tournamentByName = getTournamentByName(tournamentName);
	console.log("\nTournament by name:", JSON.stringify(tournamentByName, null, 2));

	const allTournaments = getAllTournaments();
	console.log("\nAll tournaments:", JSON.stringify(allTournaments, null, 2));

	const allUsers = getAllUsers();
	console.log("\nAll Users:", JSON.stringify(allUsers, null, 2));

	console.log("================\n");
}
