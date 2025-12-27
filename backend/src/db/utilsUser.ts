import { getDb } from './db';
import type { RunResult } from 'better-sqlite3';
import { TournamentRow, UserRow } from './types';
import { SafeUser, User, UserCreationError, UserFullProfile } from '../domain/interfaces';
import { LoginTypes } from '../domain/constants';

// ============================================================================
// MAPPERS
// ============================================================================

// Mapper to convert DB row to domain User
export const rowToUser = (row: UserRow): User => ({
	user_id: row.user_id,
	username: row.username,
	alias: row.alias,
	email: row.email,
	password: row.password ?? null,
	loginType: row.loginType,
	twoFASecret: row.twoFASecret ?? null,
	twoFAEnabled: Boolean(row.twoFAEnabled),
	created_at: row.created_at,
});

const toSafeUser = (user: User): SafeUser => {
	return {
		user_id: user.user_id,
		username: user.username,
		alias: user.alias,
		email: user.email,
		loginType: user.loginType,
		twoFAEnabled: user.twoFAEnabled,
		created_at: user.created_at,
	};
}

// ============================================================================
// CREATE
// ============================================================================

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


// ============================================================================
// READ
// ============================================================================

export const getUserByID = (userId: number): User | null => {
	const db = getDb();
	const query = db.prepare(`SELECT * FROM users WHERE user_id = ?`);
	const result = query.get(userId) as UserRow | undefined;

	if (!result) {
		return null;
	}
	const user = rowToUser(result);
	return user;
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

export const getAllUsers = (): User[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT * FROM users
		ORDER BY user_id ASC`);
	const result = query.all() as UserRow[];
	const users: User[] = result.map(rowToUser);
	return users;
}

export const getUserFullProfile = (userId: number): UserFullProfile => {
	const db = getDb();

	// 1) Fetch user
	const user: User | null = getUserByID(userId);
	if (!user) {
		throw new Error('User not found');
	}
	const safeUser = toSafeUser(user);

	// 2) Fetch tournaments the user participated in
	const tourRows = db.prepare(`
		SELECT DISTINCT *
		FROM tournaments t
		JOIN tournament_players tp ON tp.tournament_id = t.tournament_id
		WHERE tp.player_id = ?
		ORDER BY t.created_at DESC
	`).all(userId) as TournamentRow[];

	const tournaments = tourRows.map(t => ({
		tournament_id: t.tournament_id,
		name: t.name,
		created_at: t.created_at,
		position: null as string | null, // you can fill later if you compute rank
	}));

	// 3) Fetch all matches where user participated (with opponent alias)
	const matchRows = db.prepare(`
		SELECT
		m.*,
		t.name AS tournament_name,
		u_opponent.username AS opponent_username,
		u_opponent.alias AS opponent_alias
		FROM matches m
		JOIN tournaments t ON t.tournament_id = m.tournament_id
		JOIN users u_opponent
		ON u_opponent.user_id = CASE
			WHEN m.player1_id = ? THEN m.player2_id
			ELSE m.player1_id
		END
		WHERE m.player1_id = ? OR m.player2_id = ?
		ORDER BY m.created_at DESC
	`).all(userId, userId, userId) as any[];

	const matches = matchRows.map(m => {
		const isP1 = m.player1_id === userId;
		const score_for = isP1 ? m.score_p1 : m.score_p2;
		const score_against = isP1 ? m.score_p2 : m.score_p1;
		const result: 'W' | 'L' = m.winner_id === userId ? 'W' : 'L';

		return {
			match_id: m.match_id,
			tournament_id: m.tournament_id,
			tournament_name: m.tournament_name ?? null,
			date: m.created_at,
			opponent_username: m.opponent_username,
			opponent_alias: m.opponent_alias ?? null,
			result,
			score_for,
			score_against,
		};
	});

	return { user: safeUser, tournaments, matches };
}

// ============================================================================
// UPDATE
// ============================================================================

export const updateUserAlias = (userId: number, alias: string | null): void => {
	const db = getDb();

	// Clear existing aliases for this user
	const clearStmt = db.prepare(`
		UPDATE users
		SET alias = NULL
		WHERE user_id = ?
	`);
	clearStmt.run(userId);

	// If null/empty: we're done (alias removed)
	if (!alias || alias.trim() === '') {
		return;
	}
	const trimmedAlias = alias.trim();

	const insertQuery = db.prepare(`
		UPDATE users
		SET alias = ?
		WHERE user_id = ?
	`);
	insertQuery.run(trimmedAlias, userId);
}

export const updateUserUsername = (userId: number, username: string): void => {
	const db = getDb();

	const insertUsername = db.prepare('UPDATE users SET username = ? WHERE user_id = ?');
	insertUsername.run(username, userId);
}

export const updateUserPassword = (userId: number, password: string): void => {
	const db = getDb();

	const insertPassword = db.prepare('UPDATE users SET password = ? WHERE user_id = ?');
	insertPassword.run(password, userId);
}
