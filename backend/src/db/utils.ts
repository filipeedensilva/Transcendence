import { getDb } from './db';
import { TournamentRow } from './types';
import { User, UserCreationError } from '../domain/interfaces';
import { createUser, getUserByUsername, getAllUsers, updateUserAlias } from './utilsUser';
import { createTournament, getTournamentByName, getAllTournaments, addUserToTournament, updateTournamentStatus } from './utilsTournament';
import { genSalt, hash } from "bcrypt-ts";
import { acceptFriendRequest, createFriendRequest, getAllUserFriendRequests, getAllUserFriends } from './utilsFriends';

export function testFriendsFlow(userA: number, userB: number) {
	try {
		console.log(`Creating friend request from ${userA} to ${userB}`);
		const req = createFriendRequest(userA, userB);
		console.log('Friend request created:', req);

		console.log(`Getting all friend requests for user ${userA}`);
		const requestsA = getAllUserFriendRequests(userA);
		console.log('User A sent:', requestsA.sent);
		console.log('User A received:', requestsA.received);

		console.log(`Getting all friend requests for user ${userB}`);
		const requestsB = getAllUserFriendRequests(userB);
		console.log('User B sent:', requestsB.sent);
		console.log('User B received:', requestsB.received);

		console.log(`Accepting friend request ${req.request_id}`);
		const friendship = acceptFriendRequest(req.request_id);
		console.log('Friendship created:', friendship);

		console.log(`Getting all friends for user ${userA}`);
		const friendsA = getAllUserFriends(userA);
		console.log('User A friends:', friendsA);

		console.log(`Getting all friends for user ${userB}`);
		const friendsB = getAllUserFriends(userB);
		console.log('User B friends:', friendsB);
	} catch (err) {
		console.error('Test error:', err);
	}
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
		updateUserAlias(existingUser.user_id, alias);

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

		const created = createTournament(name, 8);
		return {
		tournament_id: created.tournament_id,
		name: created.name,
		status: created.status,
		size: created.size,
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
		round
		) VALUES (?, ?, ?, ?, ?, ?, ?)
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

	if (player0 === undefined || player1 === undefined
		|| player2 === undefined || player3 === undefined) {
			return;
	}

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
		const tournament = createTournament(tournamentName, 8);
		console.log("Created tournament: ", tournament);
	} catch (err) {
		console.log("Tournament already exists: ", tournamentName);
	}

	// Create tournament 2
	try {
		const tournament = createTournament("Championship2", 4);
		updateTournamentStatus(tournament.tournament_id, 'closed');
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
		createFriendRequest(4, 1);
		createFriendRequest(1, 3);
	} catch (err) {
		console.log(err);
	}
	testFriendsFlow(1, 2);
	testFriendsFlow(2, 1);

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

	// Seed specific UI test data for frontend (USER_TEST_UI_* etc)
	await seedUiTestData();

	console.log("================\n");
}
