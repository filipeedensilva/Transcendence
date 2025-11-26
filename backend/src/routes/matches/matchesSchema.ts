export const matchSchema = {
	$id: 'Match',
	type: 'object',
	properties: {
		match_id: { type: 'integer' },
		player1_id: { type: 'integer' },
		player2_id: { type: 'integer' },
		tournament_id: { type: 'integer' },
		round: { type: 'integer' },
		winner_id: { type: 'integer' },
		score_p1: { type: 'integer' },
		score_p2: { type: 'integer' },
		created_at: { type: 'string' }
	},
	required: ['match_id', 'player1_id', 'player2_id', 'created_at'],
	additionalProperties: false
};

export const getMatchResponse = {
	$id: 'MatchResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'Match#' }
	}
};

export const getAllMatchesResponse = {
	$id: 'AllMatchesResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: {
			type: 'array',
			items: { $ref: 'Match#' }
		}
	}
};
