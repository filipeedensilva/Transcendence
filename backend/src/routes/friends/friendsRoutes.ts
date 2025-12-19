import { FastifyInstance, FastifyPluginCallback, FastifyReply, FastifyRequest, RouteOptions } from "fastify";
import { FriendError, FriendRequest, Friends, UserFriendRequests } from "../../domain/interfaces";
import { acceptFriendRequest, createFriendRequest, declineFriendRequest, deleteFriendship, getAllUserFriendRequests, getAllUserFriends, getFriendRequestByID } from "../../db/utilsFriends";
import { getUserByUsername } from "../../db/utilsUser";
import { presenceStore } from "../../presence/onlineStatusStore";
import { FriendErrorCodes, FriendshipUpdatedPayload } from "../../domain/constants";

const getAllUserFriendRequestsOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/friends/requests',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'AllUserFriendRequestsResponse#' } } },
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const userId = (req.user as { user_id: number }).user_id;
		const requests: UserFriendRequests = getAllUserFriendRequests(userId);
		reply.send({ status: 'ok', data: requests});
	}
});

const sendFriendRequestOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/friends/requests',
	preHandler: [app.jwtAuth],
	schema: {
		body: {
			type: 'object',
			required: ['receiver_username'],
			properties: {
				receiver_username: { type: 'string' }
			}
		},
		response: {
			201: { $ref: 'FriendRequestResponse#' },
			400: { $ref: 'FriendErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		try {
			const sender_id = (req.user as { user_id: number }).user_id;
			const receiver_username = (req.body as { receiver_username: string }).receiver_username;
			const receiver = getUserByUsername(receiver_username);
			if (!receiver) {
				const errorCode: FriendErrorCodes = 'missingReceiver';
				return reply.code(400).send({
					status: 'error',
					code: errorCode,
				});
			}
			const payload: FriendshipUpdatedPayload = { type: 'friendship-updated' };
			presenceStore.broadcast(receiver.user_id, payload);
			const friendRequest: FriendRequest = createFriendRequest(sender_id, receiver.user_id);
			return reply.code(201).send({ status: 'ok', data: friendRequest });
		} catch (err: any) {
			if (err instanceof FriendError) {
				return reply.code(400).send({ status: 'error', code: err.code });
			}
			return reply.code(500).send({ status: 'error', message: err.message });
		}
	}
});

const acceptFriendRequestOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/friends/requests/:request_id/accept',
	preHandler: [app.jwtAuth],
	schema: {
		params: {
			type: 'object',
			required: ['request_id'],
			properties: {
				request_id: { type: 'number' }
			},
			additionalProperties: false
		},
		response: {
			201: { $ref: 'FriendsResponse#' },
			400: { $ref: 'FriendErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		try {
			const { request_id } = req.params as { request_id: number };
			const friends: Friends = acceptFriendRequest(request_id);

			// Broadcast to the other user
			const userId1 = friends.user_id_1;
			const userId2 = friends.user_id_2;
			const senderId = (req.user as { user_id: number }).user_id;
			const otherUserId = senderId === userId1 ? userId2 : userId1;
			const payload: FriendshipUpdatedPayload = { type: 'friendship-updated' };
			presenceStore.broadcast(otherUserId, payload);

			return reply.code(201).send({ status: 'ok', data: friends });
		} catch (err: any) {
			if (err instanceof FriendError) {
				return reply.code(400).send({ status: 'error', code: err.code });
			}
			return reply.code(500).send({ status: 'error', message: err.message });
		}
	}
});

const declineFriendRequestOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'DELETE',
	url: '/friends/requests/:request_id',
	preHandler: [app.jwtAuth],
	schema: {
		params: {
			type: 'object',
			required: ['request_id'],
			properties: {
				request_id: { type: 'number' }
			}
		},
		response: {
			200: { $ref: 'SuccessResponse#' },
			400: { $ref: 'FriendErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		try {
			const { request_id } = req.params as { request_id: number };
			const friendRequest: FriendRequest | null = getFriendRequestByID(request_id);
			if (!friendRequest) {
				return reply.code(400).send({ status: 'error', code: "missingRequest" });
			}
			// Broadcast to the other user
			const userId1 = friendRequest.sender_id;
			const userId2 = friendRequest.receiver_id;
			const senderId = (req.user as { user_id: number }).user_id;
			const otherUserId = senderId === userId1 ? userId2 : userId1;
			const payload: FriendshipUpdatedPayload = { type: 'friendship-updated' };
			presenceStore.broadcast(otherUserId, payload);

			declineFriendRequest(request_id);
			return reply.code(200).send({ status: 'ok' });
		} catch (err: any) {
			if (err instanceof FriendError) {
				return reply.code(400).send({ status: 'error', code: err.code });
			}
			return reply.code(500).send({ status: 'error', message: err.message });
		}
	}
});

export const getAllUserFriendsOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/friends/myFriends',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'AllUserFriendsResponse#' } } },
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const userId = (req.user as { user_id: number }).user_id;
		const friendships: Friends[] = getAllUserFriends(userId);

		const allFriendsData = friendships.map((friend) => {
			const userIsFirstUser = friend.user_id_1 === userId;

			const friendId: number = userIsFirstUser
				? friend.user_id_2
				: friend.user_id_1;
			const friendUsername: string = userIsFirstUser
				? friend.user_id_2_username
				: friend.user_id_1_username;
			const friendAlias: string | null = userIsFirstUser
				? friend.user_id_2_alias
				: friend.user_id_1_alias;

			// Presence info from in-memory store
			const presence = presenceStore.getStatus(friendId);

			return {
				friend_id: friendId,
				friend_username: friendUsername,
				friend_alias: friendAlias,
				online: presence.online,
				lastSeen: presence.lastSeen,
			};
		});

		return reply.send({ status: 'ok', data: allFriendsData });
	}
});

const deleteFriendshipOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'DELETE',
	url: '/friends/:friend_id',
	preHandler: [app.jwtAuth],
	schema: {
		params: {
			type: 'object',
			required: ['friend_id'],
			properties: {
				friend_id: { type: 'number' }
			}
		},
		response: {
			200: { $ref: 'SuccessResponse#' },
			400: { $ref: 'FriendErrorResponse#' },
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		try {
			const userId = (req.user as { user_id: number }).user_id;
			const { friend_id } = req.params as { friend_id: number };

			deleteFriendship(userId, friend_id);

			// Notify the other user
			const payload: FriendshipUpdatedPayload = { type: 'friendship-updated' };
			presenceStore.broadcast(friend_id, payload);

			return reply.code(200).send({ status: 'ok' });
		} catch (err: any) {
			if (err instanceof FriendError) {
				return reply.code(400).send({ status: 'error', code: err.code });
			}
			return reply.code(500).send({ status: 'error', message: err.message });
		}
	}
});

export const userFriendsRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	app.route(getAllUserFriendRequestsOpts(app));
	app.route(sendFriendRequestOpts(app));
	app.route(acceptFriendRequestOpts(app));
	app.route(declineFriendRequestOpts(app));

	app.route(getAllUserFriendsOpts(app));
	app.route(deleteFriendshipOpts(app));

	done();
}
