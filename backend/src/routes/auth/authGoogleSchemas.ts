// export const newGoogleUserInfo = {
// 	$id: 'NewGoogleUserInfo',
// 	type: 'object',
// 	properties: {
// 		id: { type: 'string' },
// 		name: { type: 'string' },
// 		email: { type: 'string' }
// 	},
// 	required: ['id', 'name', 'email'],
// 	additionalProperties: false
// };

// export const noUserResponse = {
// 	$id: 'NoUserResponse',
// 	type: 'object',
// 	properties: {
// 		status: { type: 'string' },
// 		data: { $ref: 'NewGoogleUserInfo#' }
// 	},
// 	required: ['status', 'data'],
// 	additionalProperties: false
// }

// export const getGoogleUserResponse = {
// 	$id: 'GoogleUserResponse',
// 	type: 'object',
// 	properties: {
// 		status: { type: 'string' },
// 		data: { $ref: 'User#' },
// 		token: { type: 'string' }
// 	},
// 	required: ['status', 'data'],
// 	additionalProperties: false
// }
