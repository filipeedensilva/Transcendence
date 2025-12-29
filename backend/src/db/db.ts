import Database from 'better-sqlite3';
import type { Database as BetterSqlite3Database } from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

let db: BetterSqlite3Database | null = null;

export function getDb(): BetterSqlite3Database {
	if (!db) {
		const DB_PATH = path.join(process.cwd(), 'sqlite/db/app.db');
		const dir = path.dirname(DB_PATH);

		if (!fs.existsSync(dir)) {
			fs.mkdirSync(dir, { recursive: true });
		}

		// const dbPath: string = path.resolve(__dirname, '../../sqlite/db/transcendence.db');
		db = new Database(DB_PATH);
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
				size INTEGER NOT NULL CHECK (size IN (2, 4, 8, 16)),
				rounds INTEGER,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS users (
				user_id INTEGER PRIMARY KEY AUTOINCREMENT,
				username TEXT NOT NULL UNIQUE,
				alias TEXT,
				email TEXT NOT NULL UNIQUE,
				password TEXT,
				loginType TEXT NOT NULL,
				twoFASecret TEXT,
				twoFAEnabled BOOLEAN NOT NULL DEFAULT 0,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS matches (
				match_id INTEGER PRIMARY KEY AUTOINCREMENT,
				player1_id INTEGER NOT NULL,
				player2_id INTEGER NOT NULL,
				tournament_id INTEGER,
				round INTEGER,
				winner_id INTEGER,
				score_p1 INTEGER,
				score_p2 INTEGER,
				win_reason TEXT,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP,
				FOREIGN KEY (tournament_id) REFERENCES tournaments(tournament_id) ON DELETE CASCADE,
				FOREIGN KEY (player1_id) REFERENCES users(user_id) ON DELETE CASCADE,
				FOREIGN KEY (player2_id) REFERENCES users(user_id) ON DELETE CASCADE,
				FOREIGN KEY (winner_id) REFERENCES users(user_id) ON DELETE SET NULL
				CHECK (
					(tournament_id IS NULL AND round IS NULL) OR
					(tournament_id IS NOT NULL AND round IS NOT NULL)
				)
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

		db.exec(`
			CREATE TABLE IF NOT EXISTS friend_requests (
				request_id INTEGER PRIMARY KEY AUTOINCREMENT,
				sender_id INTEGER NOT NULL,
				receiver_id INTEGER NOT NULL,
				created_at TEXT DEFAULT CURRENT_TIMESTAMP,
				UNIQUE(sender_id, receiver_id),
				FOREIGN KEY (sender_id) REFERENCES users(user_id) ON DELETE CASCADE,
				FOREIGN KEY (receiver_id) REFERENCES users(user_id) ON DELETE CASCADE
			);
		`);

		db.exec(`
			CREATE TABLE IF NOT EXISTS friends (
				user_id_1 INTEGER NOT NULL,
				user_id_2 INTEGER NOT NULL,
				created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (user_id_1, user_id_2),
				FOREIGN KEY (user_id_1) REFERENCES users(user_id) ON DELETE CASCADE,
				FOREIGN KEY (user_id_2) REFERENCES users(user_id) ON DELETE CASCADE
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
