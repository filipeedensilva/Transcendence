export const userOnlineSchema = {
	$id: 'OnlineStatus',
	type: 'object',
	properties: {
		user_id: { type: 'integer' },
		online: { type: 'boolean' },
		lastSeen: { type: 'integer' },
	},
	required: ['user_id', 'online', 'lastSeen'],
	additionalProperties: false
};

export const getOnlineStatusResponse = {
	$id: 'OnlineStatusResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'OnlineStatus#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}
