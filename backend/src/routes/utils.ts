import { TOURNAMENT_STATUSES } from "../tournament/constants";

//  Test Response
export const testInfoResponse = {
	$id: 'TestInfoResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		message: { type: 'string' },
	},
	additionalProperties: false,
}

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

export const tournamentSchema = {
	$id: 'Tournament',
	type: 'object',
	properties: {
		tournament_id: { type: 'integer' },
		name: { type: 'string' },
		status: { type: 'string', enum: TOURNAMENT_STATUSES },
		max_players: { type: 'integer' },
		rounds: { type: ['integer', 'null'] },
		players: {
			type: 'array',
			items: { $ref: 'User#' },
			default: []
		},
		created_at: { type: 'string' }
	},
	required: [
		'tournament_id',
		'name',
		'status',
		'max_players',
		'rounds',
		'players',
		'created_at'
	],
	additionalProperties: false
};

export const allTournamentsResponse = {
	$id: 'AllTournamentsResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: {
			type: 'array',
			items: { $ref: 'Tournament#' }
		}
	},
	required: ['status', 'data'],
	additionalProperties: false
}

export const tournamentResponse = {
	$id: 'TournamentResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'Tournament#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}

export const errorResponse = {
	$id: 'ErrorResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		message: { type: 'string' },
	},
	required: ['status', 'message'],
	additionalProperties: false
}

// Users responses
export const allUsersResponse = {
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

export const userResponse = {
	$id: 'UserResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'User#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}
