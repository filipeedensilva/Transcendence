import Database from 'better-sqlite3';


export const createTournament = (db: Database) => {
	db.prepare(`INSERT INTO tournaments (name, max_players) VALUES (?, ?)`);
}

export const getTournamentByName = (db: Database) => {
	db.prepare(`SELECT * FROM users WHERE name = ?`);
}

export const createUser = (db: Database) => {
	db.prepare(`INSERT INTO users (username) VALUES (?)`);
}

export const getUserByUsername = (db: Database) => {
	db.prepare(`SELECT * FROM users WHERE username = ?`);
}
