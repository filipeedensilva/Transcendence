import db from './db';

const MAX_PLAYERS: number = 10;

export const createTournament = (name: string) => {
	const query = db.prepare(`
		INSERT INTO tournaments (name, max_players)
		VALUES (?, ?)
	`);
	const result = query.run(name, MAX_PLAYERS);
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const getTournamentByName = (name: string) => {
	const query = db.prepare(`SELECT * FROM tournaments WHERE name = ?`);
	const result = query.get(name);
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const getTournamentByID = (id: number) => {
	const query = db.prepare(`SELECT * FROM tournaments WHERE tournament_id = ?`);
	const result = query.get(id);
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const getAllTournaments = () => {
	const query = db.prepare(`SELECT * FROM tournaments`);
	const result = query.all();
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const createUser = (username: string) => {
	const query = db.prepare(`
		INSERT INTO users (username) VALUES (?)
	`);
	const result = query.run(username);
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const getUserByUsername = (username: string) => {
	const query = db.prepare(`SELECT * FROM users WHERE username = ?`);
	const result = query.get(username);
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const getUserByID = (id: number) => {
	const query = db.prepare(`SELECT * FROM users WHERE user_id = ?`);
	const result = query.get(id);
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const getAllUsers = () => {
	const query = db.prepare(`SELECT * FROM users`);
	const result = query.all();
	// console.log("Query: ", query);
	// console.log("Result: ", result);
	return result;
}

export const testDatabase = () {
	console.log("=== DB TESTS ===");

	console.log("db: ", db);
	try {
		createTournament("teste");
	} catch (err) {
		console.log("Tournament already exists:", err);
	}
	try {
		createUser("alice300");
	} catch (err) {
		console.log("Tournament already exists:", err);
	}

	const tournament = getTournamentByName("championship");
	console.log("Tournament by name:", tournament);

	const tournament1 = getTournamentByID(1);
	console.log("Tournament by id1:", tournament1);

	const tournament2 = getTournamentByID(2);
	console.log("Tournament by id2:", tournament2);

	const allTournaments = getAllTournaments();
	console.log("All tournaments:", allTournaments);

	const user = getUserByUsername("alice");
	console.log("User by username:", user);

	const user1 = getUserByID(10);
	console.log("User by id1:", user1);

	const user2 = getUserByID(3);
	console.log("User by id2:", user2);

	const allUsers = getAllUsers();
	console.log("All Users:", allUsers);

	console.log("================");
}
