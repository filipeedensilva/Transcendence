import { USER_ERRORS, LOGIN_TYPES } from "../../domain/constants";

export const userSchema = {
	$id: 'User',
	type: 'object',
	properties: {
		user_id: { type: 'integer' },
		username: { type: 'string' },
		alias: { type: 'string' },
		email: { type: 'string' },
		password: { type: 'string' },
		loginType: { type: 'string', enum: LOGIN_TYPES },
		twoFAEnabled: { type: 'boolean' },
		created_at: { type: 'string' }
	},
	required: ['user_id', 'username', 'email', 'loginType'],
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

export const getCurrentUserResponse = {
	$id: 'CurrentUserResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		user: { $ref: 'User#' }
	},
	required: ['status', 'user'],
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

export const getAllUsersListResponse = {
	$id: 'AllUsersListResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: {
			type: 'array',
			items: { type: 'string'}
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

