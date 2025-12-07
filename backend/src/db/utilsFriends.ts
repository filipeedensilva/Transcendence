import { RunResult } from "better-sqlite3";
import { getDb } from "./db";
import { FriendRequestRow, FriendsRow } from "./types";
import { FriendError, FriendRequest, Friends, UserFriendRequests } from "../domain/interfaces";

// ============================================================================
// MAPPERS
// ============================================================================

// Mapper to convert DB row to domain FriendRequest
export const rowToFriendRequest = (row: FriendRequestRow): FriendRequest => ({
	request_id: row.request_id,
	sender_id: row.sender_id,
	sender_username: row.sender_username,
	sender_alias: row.sender_alias,
	receiver_id: row.receiver_id,
	receiver_username: row.receiver_username,
	receiver_alias: row.receiver_alias,
	created_at: row.created_at,
});

// Mapper to convert DB row to domain Friends
export const rowToFriends = (row: FriendsRow): Friends => ({
	user_id_1: row.user_id_1,
	user_id_1_username: row.user_id_1_username,
	user_id_1_alias: row.user_id_1_alias,
	user_id_2: row.user_id_2,
	user_id_2_username: row.user_id_2_username,
	user_id_2_alias: row.user_id_2_alias,
	created_at: row.created_at,
});

// ============================================================================
// VALIDATION
// ============================================================================

const invertedFriendRequestExists = (sender_id: number, receiver_id: number): Boolean => {
	const db = getDb();
	const query = db.prepare(`
		SELECT *
		FROM friend_requests
		WHERE sender_id = ?
		AND receiver_id = ?
		ORDER BY sender_id ASC
	`);
	const result = query.get(receiver_id, sender_id) as FriendRequestRow[];
	return result ? true : false;
}

const alreadyFriends = (sender_id: number, receiver_id: number): Boolean => {
	const user1 = Math.min(sender_id, receiver_id);
	const user2 = Math.max(sender_id, receiver_id);
	const db = getDb();
	const query = db.prepare(`
		SELECT *
		FROM friends
		WHERE user_id_1 = ?
		AND user_id_2 = ?
	`);
	const result = query.get(user1, user2) as FriendRequestRow[];
	return result ? true : false;
}

// ============================================================================
// CREATE
// ============================================================================

export const createFriendRequest = (sender_id: number, receiver_id: number): FriendRequest => {
	if (sender_id === receiver_id) {
		throw new FriendError("sameUsers");
	}
	if (invertedFriendRequestExists(sender_id, receiver_id)) {
		throw new FriendError("alreadyExists");
	}
	if (alreadyFriends(sender_id, receiver_id)) {
		throw new FriendError("alreadyFriends");
	}
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO friend_requests (sender_id, receiver_id) VALUES (?, ?)
	`);
	try {
		const result: RunResult = insertQuery.run(sender_id, receiver_id);
		const selectQuery = db.prepare(`
			SELECT fr.*,
				u_sender.username as sender_username,
				u_sender.alias as sender_alias,
				u_receiver.username as receiver_username,
				u_receiver.alias as receiver_alias
			FROM friend_requests fr
			LEFT JOIN users u_sender ON u_sender.user_id = fr.sender_id
			LEFT JOIN users u_receiver ON u_receiver.user_id = fr.receiver_id
			WHERE request_id = ?
		`);
		const createdRequest = selectQuery.get(Number(result.lastInsertRowid)) as FriendRequestRow | undefined;

		if (!createdRequest) {
			throw new Error('Failed to fetch created request');
		}
		const friendRequest: FriendRequest = rowToFriendRequest(createdRequest);
		return friendRequest;
	} catch (error: unknown) {
		const err = error as { code?: string; message?: string };
		const errorCode: string = String(err?.code ?? '');
		if (errorCode === "SQLITE_CONSTRAINT_UNIQUE") {
			throw new FriendError("alreadyExists");
		}
		throw err;
	}
}

export const createFriends = (user_id_1: number, user_id_2: number): Friends => {
	if (user_id_1 === user_id_2) {
		throw new FriendError("sameUsers");
	}
	const db = getDb();
	const insertQuery = db.prepare(`
		INSERT INTO friends (user_id_1, user_id_2) VALUES (?, ?)
	`);
	try {
		const user1 = Math.min(user_id_1, user_id_2);
		const user2 = Math.max(user_id_1, user_id_2);
		insertQuery.run(user1, user2);
		const selectQuery = db.prepare(`
			SELECT f.*,
				u1.username AS user_id_1_username,
				u1.alias AS user_id_1_alias,
				u2.username AS user_id_2_username,
				u2.alias AS user_id_2_alias
			FROM friends f
			LEFT JOIN users u1 ON u1.user_id = f.user_id_1
			LEFT JOIN users u2 ON u2.user_id = f.user_id_2
			WHERE user_id_1 = ?
			AND user_id_2 = ?
		`);
		const createdFriendsRow = selectQuery.get(user1, user2) as FriendsRow | undefined;
		if (!createdFriendsRow) {
			throw new Error('Failed to fetch added friends');
		}
		const friends: Friends = rowToFriends(createdFriendsRow);
		return friends;
	} catch (error: unknown) {
		const err = error as { code?: string; message?: string };
		const errorCode: string = String(err?.code ?? '');
		if (errorCode === "SQLITE_CONSTRAINT_UNIQUE") {
			throw new FriendError("alreadyFriends");
		}
		throw err;
	}
}

// ============================================================================
// READ
// ============================================================================

export const getFriendRequestByID = (request_id: number): FriendRequest | null => {
	const db = getDb();
	const selectQuery = db.prepare(`
		SELECT fr.*,
			u_sender.username as sender_username,
			u_sender.alias as sender_alias,
			u_receiver.username as receiver_username,
			u_receiver.alias as receiver_alias
		FROM friend_requests fr
		LEFT JOIN users u_sender ON u_sender.user_id = fr.sender_id
		LEFT JOIN users u_receiver ON u_receiver.user_id = fr.receiver_id
		WHERE request_id = ?
	`);
	const result = selectQuery.get(request_id) as FriendRequestRow | undefined;
	if (!result) {
		return null;
	}
	const user = rowToFriendRequest(result);
	return user;
}

export const getAllUserFriendRequests = (
	user_id: number
): UserFriendRequests => {
	const db = getDb();
	const sentQuery = db.prepare(`
		SELECT fr.*,
			u_sender.username as sender_username,
			u_sender.alias as sender_alias,
			u_receiver.username as receiver_username,
			u_receiver.alias as receiver_alias
		FROM friend_requests fr
		LEFT JOIN users u_sender ON u_sender.user_id = fr.sender_id
		LEFT JOIN users u_receiver ON u_receiver.user_id = fr.receiver_id
		WHERE sender_id = ?
		ORDER BY sender_id ASC
	`);
	const receivedQuery = db.prepare(`
		SELECT fr.*,
			u_sender.username as sender_username,
			u_sender.alias as sender_alias,
			u_receiver.username as receiver_username,
			u_receiver.alias as receiver_alias
		FROM friend_requests fr
		LEFT JOIN users u_sender ON u_sender.user_id = fr.sender_id
		LEFT JOIN users u_receiver ON u_receiver.user_id = fr.receiver_id
		WHERE receiver_id = ?
		ORDER BY sender_id ASC
	`);
	const sentResult = sentQuery.all(user_id) as FriendRequestRow[];
	const receivedResult = receivedQuery.all(user_id) as FriendRequestRow[];
	const sent: FriendRequest[] = sentResult.map(rowToFriendRequest);
	const received: FriendRequest[] = receivedResult.map(rowToFriendRequest);

	return { sent, received };
}

export const getAllUserFriends = (user_id: number): Friends[] => {
	const db = getDb();
	const query = db.prepare(`
		SELECT f.*,
			u1.username AS user_id_1_username,
			u1.alias AS user_id_1_alias,
			u2.username AS user_id_2_username,
			u2.alias AS user_id_2_alias
		FROM friends f
		LEFT JOIN users u1 ON u1.user_id = f.user_id_1
		LEFT JOIN users u2 ON u2.user_id = f.user_id_2
		WHERE user_id_1 = ?
		OR user_id_2 = ?
		ORDER BY user_id_1 ASC
	`);
	const result = query.all(user_id, user_id) as FriendsRow[];
	const userRequests: Friends[] = result.map(rowToFriends);
	return userRequests;
}

// ============================================================================
// UPDATE
// ============================================================================

export const acceptFriendRequest = (request_id: number): Friends => {
	const db = getDb();
	const request = db.prepare(`
		SELECT fr.*,
			u_sender.username as sender_username,
			u_sender.alias as sender_alias,
			u_receiver.username as receiver_username,
			u_receiver.alias as receiver_alias
		FROM friend_requests fr
		LEFT JOIN users u_sender ON u_sender.user_id = fr.sender_id
		LEFT JOIN users u_receiver ON u_receiver.user_id = fr.receiver_id
		WHERE request_id = ?
	`).get(request_id) as FriendRequestRow | undefined;
	if (!request) {
		throw new FriendError("missingRequest");
	}

	const { sender_id, receiver_id } = request;
	try {
		const friendship: Friends = createFriends(sender_id, receiver_id);
		const deleteRequest = db.prepare(`
			DELETE FROM friend_requests WHERE request_id = ?
		`);
		deleteRequest.run(request_id);
		return friendship;
	} catch (err: any) {
		if (err.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
			throw new FriendError("alreadyFriends");
		}
		throw err;
	}
}

// ============================================================================
// DELETE
// ============================================================================

export const declineFriendRequest = (request_id: number): void => {
	const db = getDb();

	const result = db.prepare(`
		DELETE FROM friend_requests WHERE request_id = ?
	`).run(request_id);

	if (result.changes === 0) {
		throw new FriendError("missingRequest");
	}
};

export const deleteFriendship = (user_id_1: number, user_id_2: number): void => {
	const db = getDb();

	const user_1 = Math.min(user_id_1, user_id_2);
	const user_2 = Math.max(user_id_1, user_id_2);

	const result = db.prepare(`
		DELETE FROM friends
		WHERE user_id_1 = ?
			AND user_id_2 = ?
	`).run(user_1, user_2);

	if (result.changes === 0) {
		throw new FriendError("missingFriends");
	}
};
