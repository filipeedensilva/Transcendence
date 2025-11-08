import { TOURNAMENT_STATUSES } from "../../domain/constants";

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

export const getAllTournamentsResponse = {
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

export const getTournamentResponse = {
	$id: 'TournamentResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'Tournament#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}
