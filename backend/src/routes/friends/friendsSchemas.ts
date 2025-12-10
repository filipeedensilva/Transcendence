import { FRIEND_ERROR_CODES } from "../../domain/constants";

export const friendRequestSchema = {
	$id: 'FriendRequest',
	type: 'object',
	properties: {
		request_id: { type: 'integer' },
		sender_id: { type: 'integer' },
		sender_username: { type: 'string' },
		sender_alias: { type: ['string', 'null'] },
		receiver_id: { type: 'integer' },
		receiver_username: { type: 'string' },
		receiver_alias: { type: ['string', 'null'] },
		created_at: { type: 'string' },
	},
	required: [
		'request_id',
		'sender_id',
		'sender_username',
		'sender_alias',
		'receiver_id',
		'receiver_username',
		'receiver_alias'
	],
	additionalProperties: false
};

export const getFriendRequestResponse = {
	$id: 'FriendRequestResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'FriendRequest#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}

export const getAllUserFriendRequestsResponse = {
	$id: 'AllUserFriendRequestsResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: {
			type: 'object',
			properties: {
				sent: {
					type: 'array',
					items: { $ref: 'FriendRequest#' }
				},
				received: {
					type: 'array',
					items: { $ref: 'FriendRequest#' }
				},
			},
			required: ['sent', 'received'],
			additionalProperties: false
		}
	},
	required: ['status', 'data'],
	additionalProperties: false
};

export const friendsSchema = {
	$id: 'Friends',
	type: 'object',
	properties: {
		user_id_1: { type: 'integer' },
		user_id_1_username: { type: 'string' },
		user_id_1_alias: { type: ['string', 'null'] },
		user_id_2: { type: 'integer' },
		user_id_2_username: { type: 'string' },
		user_id_2_alias: { type: ['string', 'null'] },
		created_at: { type: 'string' },
	},
	required: [
		'user_id_1',
		'user_id_1_username',
		'user_id_1_alias',
		'user_id_2',
		'user_id_2_username',
		'user_id_2_alias'
	],
	additionalProperties: false
};

export const getFriendsResponse = {
	$id: 'FriendsResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'Friends#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}

export const getAllUserFriendsResponse = {
	$id: 'AllUserFriendsResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: {
			type: 'array',
			items: {
				type: 'object',
				properties: {
					friend_id: { type: 'integer' },
					friend_username: { type: 'string' },
					friend_alias: { type: ['string', 'null'] },
					online: { type: 'boolean' },
					lastSeen: { type: 'integer' }
				},
				required: [
					'friend_id',
					'friend_username',
					'friend_alias',
					'online',
					'lastSeen'
				],
				additionalProperties: false
			}
		}
	},
	required: ['status', 'data'],
	additionalProperties: false
};

export const friendErrorResponse = {
	$id: 'FriendErrorResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		code: { type: 'string', enum: FRIEND_ERROR_CODES },
	},
	required: ['status', 'code'],
	additionalProperties: false
}
