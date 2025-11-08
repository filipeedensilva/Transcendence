export const newGoogleUserInfo = {
	$id: 'NewGoogleUserInfo',
	type: 'object',
	properties: {
		id: { type: 'string' },
		name: { type: 'string' },
		email: { type: 'string' }
	},
	required: ['id', 'name', 'email'],
	additionalProperties: false
};

export const noUserResponse = {
	$id: 'NoUserResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		data: { $ref: 'NewGoogleUserInfo#' }
	},
	required: ['status', 'data'],
	additionalProperties: false
}
