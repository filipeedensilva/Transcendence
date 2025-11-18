import Database from 'better-sqlite3';
import type { Database as BetterSqlite3Database } from 'better-sqlite3';
import path from 'path';

let db: BetterSqlite3Database | null = null;

export function getDb(): BetterSqlite3Database {
	if (!db) {
		const dbPath: string = path.resolve(__dirname, '../../sqlite/transcendence.db');
		db = new Database(dbPath);
		db.pragma('journal_mode = WAL');        // Use Write-Ahead Logging for better concurrency and reliability.
		db.pragma('foreign_keys = ON');         // Enforce foreign key constraints to maintain relational integrity.
		db.pragma('busy_timeout = 5000');       // Wait up to 5 seconds if the database is locked before throwing an error.
		db.pragma('synchronous = NORMAL');      // Balance performance and safety—some risk of data loss on power failure, but faster writes.

		// Initialize schema
		db.exec(`
			CREATE TABLE IF NOT EXISTS tournaments (
				tournament_id INTEGER PRIMARY KEY AUTOINCREMENT,
				name TEXT NOT NULL,
				status TEXT DEFAULT 'open',
				max_players INTEGER NOT NULL,
				rounds INTEGER,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS users (
				user_id INTEGER PRIMARY KEY AUTOINCREMENT,
				username TEXT NOT NULL UNIQUE,
				email TEXT NOT NULL UNIQUE,
				password TEXT,
				loginType TEXT NOT NULL,
				twoFASecret TEXT,
				twoFAEnabled BOOLEAN NOT NULL DEFAULT 0,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS user_aliases (
				alias_id INTEGER PRIMARY KEY AUTOINCREMENT,
				user_id INTEGER NOT NULL,
				alias TEXT,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP,
				FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS matches (
				match_id INTEGER PRIMARY KEY AUTOINCREMENT,
				tournament_id INTEGER NOT NULL,
				player1_id INTEGER NOT NULL,
				player2_id INTEGER NOT NULL,
				winner_id INTEGER,
				score_p1 INTEGER,
				score_p2 INTEGER,
				round INTEGER,
				is_bye INTEGER DEFAULT 0,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP,
				FOREIGN KEY (tournament_id) REFERENCES tournaments(tournament_id) ON DELETE CASCADE,
				FOREIGN KEY (player1_id) REFERENCES users(user_id) ON DELETE CASCADE,
				FOREIGN KEY (player2_id) REFERENCES users(user_id) ON DELETE CASCADE,
				FOREIGN KEY (winner_id) REFERENCES users(user_id) ON DELETE SET NULL
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS tournament_players (
				tournament_id INTEGER NOT NULL,
				player_id INTEGER NOT NULL,
				PRIMARY KEY (tournament_id, player_id),
				FOREIGN KEY (tournament_id) REFERENCES tournaments(tournament_id) ON DELETE CASCADE,
				FOREIGN KEY (player_id) REFERENCES users(user_id) ON DELETE CASCADE
			);
		`);
	}
	return db;
}

export function closeDb(): void {
	if (db) {
		db.close();
		db = null;
	}
}

// const dbPath = path.resolve(__dirname, '../../sqlite/transcendence.db');
// const db: BetterSqlite3Database = new Database(dbPath);

// db.pragma('journal_mode = WAL');        // Use Write-Ahead Logging for better concurrency and reliability.
// db.pragma('foreign_keys = ON');         // Enforce foreign key constraints to maintain relational integrity.
// db.pragma('busy_timeout = 5000');       // Wait up to 5 seconds if the database is locked before throwing an error.
// db.pragma('synchronous = NORMAL');      // Balance performance and safety—some risk of data loss on power failure, but faster writes.

// // Initialize schema
// db.exec(`
// 	CREATE TABLE IF NOT EXISTS tournaments (
// 		tournament_id INTEGER PRIMARY KEY AUTOINCREMENT,
// 		name TEXT NOT NULL UNIQUE,
// 		status TEXT DEFAULT 'open',
// 		max_players INTEGER NOT NULL,
// 		rounds INTEGER,
// 		created_at TEXT DEFAULT CURRENT_TIMESTAMP
// 	);
// `);

// db.exec(`
// 	CREATE TABLE IF NOT EXISTS users (
// 		user_id INTEGER PRIMARY KEY AUTOINCREMENT,
// 		username TEXT NOT NULL UNIQUE,
// 		email TEXT NOT NULL UNIQUE,
// 		created_at TEXT DEFAULT CURRENT_TIMESTAMP
// 	);
// `);

// db.exec(`
// 	CREATE TABLE IF NOT EXISTS user_aliases (
// 		alias_id INTEGER PRIMARY KEY AUTOINCREMENT,
// 		user_id INTEGER NOT NULL,
// 		alias TEXT,
// 		created_at TEXT DEFAULT CURRENT_TIMESTAMP,
// 		FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
// 	);
// `);

// db.exec(`
// 	CREATE TABLE IF NOT EXISTS matches (
// 		match_id INTEGER PRIMARY KEY AUTOINCREMENT,
// 		tournament_id INTEGER NOT NULL,
// 		player1_id INTEGER NOT NULL,
// 		player2_id INTEGER NOT NULL,
// 		winner_id INTEGER,
// 		score_p1 INTEGER,
// 		score_p2 INTEGER,
// 		round INTEGER,
// 		is_bye INTEGER DEFAULT 0,
// 		created_at TEXT DEFAULT CURRENT_TIMESTAMP,
// 		FOREIGN KEY (tournament_id) REFERENCES tournaments(tournament_id) ON DELETE CASCADE,
// 		FOREIGN KEY (player1_id) REFERENCES users(user_id) ON DELETE CASCADE,
// 		FOREIGN KEY (player2_id) REFERENCES users(user_id) ON DELETE CASCADE,
// 		FOREIGN KEY (winner_id) REFERENCES users(user_id) ON DELETE SET NULL
// 	);
// `);

// db.exec(`
// 	CREATE TABLE IF NOT EXISTS tournament_players (
// 		tournament_id INTEGER NOT NULL,
// 		player_id INTEGER NOT NULL,
// 		PRIMARY KEY (tournament_id, player_id),
// 		FOREIGN KEY (tournament_id) REFERENCES tournaments(tournament_id) ON DELETE CASCADE,
// 		FOREIGN KEY (player_id) REFERENCES users(user_id) ON DELETE CASCADE
// 	);
// `);

// export { db };
