import { USER_ERRORS } from "../../domain/constants";

export const userSchema = {
	$id: 'User',
	type: 'object',
	properties: {
		user_id: { type: 'integer' },
		username: { type: 'string' },
		email: { type: ['string', 'null'] },
		alias: {
			type: 'array',
			items: { type: 'string' },
			default: []
		},
		created_at: { type: 'string' }
	},
	required: ['user_id', 'username', 'email', 'alias', 'created_at'],
	additionalProperties: false
};

export const getUserResponse = {
	$id: 'UserResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'User#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}

export const getAllUsersResponse = {
	$id: 'AllUsersResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: {
			type: 'array',
			items: { $ref: 'User#' }
		}
	},
	required: ['status', 'data'],
	additionalProperties: false
}

export const duplicateUserResponse = {
	$id: 'DuplicateUserResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		code: { type: 'string', enum: USER_ERRORS },
		message: { type: 'string' }
	},
	required: ['status', 'code', 'message'],
	additionalProperties: false
}
