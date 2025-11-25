import { getDb } from './db';
import type { RunResult } from 'better-sqlite3';
import { TournamentRow, UserRow } from './types';
import { Tournament, User, UserCreationError, UserAlias, UserFullProfile } from '../domain/interfaces';
import { LoginTypes } from '../domain/constants';
import { genSalt, hash } from "bcrypt-ts";
import { getDb } from './db'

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

export const setUserAlias = (userId: number, alias: string | null): void => {
  const db = getDb()

  // Clear existing aliases for this user
  const clearStmt = db.prepare('DELETE FROM user_aliases WHERE user_id = ?')
  clearStmt.run(userId)

  // If null/empty: we're done (alias removed)
  if (!alias || alias.trim() === '') {
    return
  }

  const insertStmt = db.prepare(`
    INSERT INTO user_aliases (user_id, alias)
    VALUES (?, ?)
  `)
  insertStmt.run(userId, alias.trim())
}

export function getUserFullProfile(userId: number): UserFullProfile {
  const db = getDb();

  // 1) Fetch user
  const userRow = db.prepare(
    `SELECT * FROM users WHERE user_id = ?`
  ).get(userId) as UserRow | undefined;
  if (!userRow) throw new Error('User not found');

  // Load aliases from user_aliases
  const aliasRows = db.prepare(
    `SELECT alias FROM user_aliases WHERE user_id = ? ORDER BY alias_id DESC`
  ).all(userId) as UserAlias[];

  const aliases = aliasRows.map(a => a.alias);

  // rowToUser gives us the base user; we override alias with the real list
  const user = { ...rowToUser(userRow), alias: aliases };

  // 2) Fetch tournaments the user participated in
  const tourRows = db.prepare(`
    SELECT DISTINCT t.*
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
      (
        SELECT ua.alias
        FROM user_aliases ua
        WHERE ua.user_id = u_opponent.user_id
        ORDER BY ua.alias_id DESC
        LIMIT 1
      ) AS opponent_alias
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


  return { user, tournaments, matches };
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

export const seedUiTestData = async (): Promise<void> => {
  const db = getDb();
  console.log("=== Seeding UI test data (USER_TEST_UI_* + tournaments) ===");

  const usernames = [
    'USER_TEST_UI_0',
    'USER_TEST_UI_1',
    'USER_TEST_UI_2',
    'USER_TEST_UI_3',
  ];

  const testUsers: User[] = [];
  const plainPassword = 'testPass';

  // 1) Ensure users + aliases
  for (const name of usernames) {
    const email = `${name}@email.com`;
    let existingUser = getUserByUsername(name);

    if (!existingUser) {
      try {
        const salt = await genSalt(10);
        const securePassword = await hash(plainPassword, salt);
        existingUser = createUser(name, email, securePassword, 'password');
        console.log("Created UI test user:", existingUser.username);
      } catch (err) {
        if (err instanceof UserCreationError) {
          console.log(`[UserCreationError:${err.code}] ${name} -> ${err.message}`);
        } else if (err instanceof Error) {
          console.error(`Unexpected error creating UI test user ${name}:`, err.message);
        } else {
          console.error(`Unknown error creating UI test user ${name}:`, err);
        }
        // Try to recover existing
        existingUser = getUserByUsername(name);
      }
    }

    if (!existingUser) {
      console.error("Fatal: could not ensure UI test user:", name);
      continue;
    }

    // Ensure alias exists: Cool_USER_TEST_UI_*
    const alias = `Cool_${name}`;
    const aliasRow = db
      .prepare(`SELECT alias_id FROM user_aliases WHERE user_id = ? AND alias = ?`)
      .get(existingUser.user_id, alias) as { alias_id?: number } | undefined;

    if (!aliasRow) {
      db.prepare(`INSERT INTO user_aliases (user_id, alias) VALUES (?, ?)`)
        .run(existingUser.user_id, alias);
      console.log(`  - Added alias ${alias} for ${name}`);
    }

    testUsers.push(existingUser);
  }

  if (testUsers.length < 4) {
    console.error("Not enough UI test users, skipping tournament/match seed.");
    return;
  }

  const player0 = testUsers[0];
  const player1 = testUsers[1];
  const player2 = testUsers[2];
  const player3 = testUsers[3];

  // Helpers for tournaments & matches
  const ensureTournamentByName = (name: string): TournamentRow => {
    const existing = db
      .prepare(`SELECT * FROM tournaments WHERE name = ?`)
      .get(name) as TournamentRow | undefined;

    if (existing) return existing;

    const created = createTournament(name);
    return {
      tournament_id: created.tournament_id,
      name: created.name,
      status: created.status,
      max_players: created.max_players,
      rounds: created.rounds,
      created_at: created.created_at,
    };
  };

  const addPlayerSafely = (tournamentId: number, playerId: number) => {
    try {
      addUserToTournament(tournamentId, playerId);
    } catch (err) {
      // ignore "already in tournament"
      if (err instanceof Error) {
        if (!err.message.includes('User already in tournament')) {
          console.warn(`addUserToTournament(${tournamentId}, ${playerId}) ->`, err.message);
        }
      }
    }
  };

  const insertMatch = db.prepare(`
    INSERT INTO matches (
      tournament_id,
      player1_id,
      player2_id,
      winner_id,
      score_p1,
      score_p2,
      round,
      is_bye
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `);

  const hasMatchesForTournament = (tournamentId: number): boolean => {
    const row = db
      .prepare(`SELECT COUNT(*) AS c FROM matches WHERE tournament_id = ?`)
      .get(tournamentId) as { c: number };
    return Number(row.c) > 0;
  };

  // 2) Tournament A: 4-player tournament
  const mainTournament = ensureTournamentByName("UI Test Tournament");
  console.log(`Ensuring players in "${mainTournament.name}"`);

  [player0, player1, player2, player3].forEach((player) =>
    addPlayerSafely(mainTournament.tournament_id, player.user_id),
  );

  if (!hasMatchesForTournament(mainTournament.tournament_id)) {
    console.log('Inserting matches for "UI Test Tournament"...');

    // Round 1
    insertMatch.run(
      mainTournament.tournament_id,
      player0.user_id,
      player1.user_id,
      player0.user_id,
      11,
      7,
      1,
    );
    insertMatch.run(
      mainTournament.tournament_id,
      player2.user_id,
      player3.user_id,
      player3.user_id,
      9,
      11,
      1,
    );

    // Final: player0 vs player3, player0 wins
    insertMatch.run(
      mainTournament.tournament_id,
      player0.user_id,
      player3.user_id,
      player0.user_id,
      11,
      8,
      2,
    );
  } else {
    console.log('Matches already exist for "UI Test Tournament", skipping.');
  }

  // 3) Tournament B: duel between player0 and player1
  const duelTournament = ensureTournamentByName("UI Mini Duel");
  console.log(`Ensuring players in "${duelTournament.name}"`);

  [player0, player1].forEach((player) =>
    addPlayerSafely(duelTournament.tournament_id, player.user_id),
  );

  if (!hasMatchesForTournament(duelTournament.tournament_id)) {
    console.log('Inserting match for "UI Mini Duel"...');
    // single match, let USER_TEST_UI_1 win
    insertMatch.run(
      duelTournament.tournament_id,
      player0.user_id,
      player1.user_id,
      player1.user_id,
      8,
      11,
      1,
    );
  } else {
    console.log('Matches already exist for "UI Mini Duel", skipping.');
  }

  console.log("=== UI test data seed complete ===");
};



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

	try {
		const testUser: User = createUser("F3K", "filipeedensilva@gmail.com", null, 'password');
		console.log(testUser);
	}
	catch (error) {
		if (error instanceof UserCreationError) {
			console.log(`[UserCreationError:${error.code}] F3K -> ${error.message}`);
		} else if (error instanceof Error) {
			console.error('Unexpected error creating user F3K:', error.message);
		} else {
			console.error('Unknown error creating user F3K:', error);
		}
	}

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

	try {
		const testUser3: User = createUser("feden-pe", "feden-pe@student.42lisboa.com", null, '42');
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

	// Seed specific UI test data for frontend (USER_TEST_UI_* etc)
	await seedUiTestData();

	console.log("================\n");
}
