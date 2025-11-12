import { Tournament, User, UserCreationError } from '../domain/interfaces';
import db from './db';

const MAX_PLAYERS: number = 10;

export const createTournament = (name: string) => {
	const query = db.prepare(`
		INSERT INTO tournaments (name, max_players)
		VALUES (?, ?)
	`);
	const result = query.run(name, MAX_PLAYERS);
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
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return tournament;
}

export const createUser = (username: string, email: string): User => {
	const insertQuery = db.prepare(`
		INSERT INTO users (username, email) VALUES (?, ?)
	`);
	try {
		const result = insertQuery.run(username, email);
		// Fetch the created user by ID
		const selectQuery = db.prepare(`SELECT * FROM users WHERE user_id = ?`);
		const createdUser = selectQuery.get(result.lastInsertRowid);
		const user: User = {
			user_id: createdUser.user_id,
			username: createdUser.username,
			email: createdUser.email,
			alias: [],
			created_at: createdUser.created_at
		}

		return user;
	} catch (error: any) {
		const errorCode: string = String(error?.code ?? '');
		const errorMessage: string = String(error?.message ?? '');
		// console.log("DEBUG");
		// console.log(errorCode);
		// console.log(errorMessage);
		if (errorCode === 'SQLITE_CONSTRAINT_UNIQUE') {
			if (errorMessage.includes("users.username")) {
				throw new UserCreationError('username');
			} else if (errorMessage.includes("users.email")) {
				throw new UserCreationError('email');
			} else {
				throw new UserCreationError('unknown');
			}
		}
		throw error;
	}
}

export const addUserToTournament = (tournamentId: number, userId: number) => {
	const query = db.prepare(`
		INSERT INTO tournament_players (tournament_id, player_id)
		VALUES (?, ?)
	`);
	const result = query.run(tournamentId, userId);
	return result;
}

export const getTournamentByName = (name: string): Tournament | null => {
	const query = db.prepare(`SELECT * FROM tournaments WHERE name = ?`);
	const result = query.get(name);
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
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return tournament;
}

export const getTournamentByID = (id: number): Tournament | null => {
	const query = db.prepare(`SELECT * FROM tournaments WHERE tournament_id = ?`);
	const result = query.get(id);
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
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return tournament;
}

export const getAllTournaments = (): Tournament[] => {
	const query = db.prepare(`SELECT * FROM tournaments`);
	const result = query.all();

	const tournaments: Tournament[] = result.map((row) => {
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
	const query = db.prepare(`SELECT * FROM users WHERE username = ?`);
	const result = query.get(username);

	if (!result) {
		return null;
	}
	const user: User =  {
		user_id: result.user_id,
		username: result.username,
		email: result.email ?? null,
		alias: [],
		created_at: result.created_at
	}
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return user;
}

export const getUserByEmail = (email: string): User | null => {
	const query = db.prepare(`SELECT * FROM users WHERE email = ?`);
	const result = query.get(email);

	if (!result) {
		return null;
	}
	const user: User =  {
		user_id: result.user_id,
		username: result.username,
		email: result.email,
		alias: [],
		created_at: result.created_at
	}
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return user;
}

export const getUserByID = (id: number) => {
	const query = db.prepare(`SELECT * FROM users WHERE user_id = ?`);
	const result = query.get(id);

	if (!result) {
		return null;
	}
	const user: User =  {
		user_id: result.user_id,
		username: result.username,
		email: result.email ?? null,
		alias: [],
		created_at: result.created_at
	}
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return user;
}

export const getAllUsers = (): User[] => {
	const query = db.prepare(`SELECT * FROM users`);
	const result = query.all();
	const users: User[] = result.map((row) => {
		const user: User = {
			user_id: row.user_id,
			username: row.username,
			email: row.email ?? null,
			alias: [],
			created_at: row.created_at
		}
		return user;
	})
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return users;
}

export const getTournamentUsers = (tournamentId: number): User[] => {
	const query = db.prepare(`
		SELECT u.user_id, u.username, u.email, u.created_at
		FROM tournament_players tp
		INNER JOIN users u ON u.user_id = tp.player_id
		WHERE tp.tournament_id = ?
	`);
	const result = query.all(tournamentId);
	const tournamentUsers: User[] = result.map((row) => ({
		user_id: row.user_id,
		username: row.username,
		email: row.email ?? null,
		alias: [],
		created_at: row.created_at,
	}))
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return tournamentUsers;
}

export const testDatabase = () => {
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

	// Create users
	let i = 0;
	userNames.forEach(name => {
		i++;
		const email = 'email' + i + '@test.com';
		try {

			const user = createUser(name, email);
			console.log("Created user: ", user);
		} catch (err) {
			console.log("User already exists: ", name);
		}
	});

	// const testUser = createUser("F3K", "filipeedensilva@gmail.com");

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
					console.log(`  - ${name} already in tournament`);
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
