import { VALIDATION_ERROR_CODES } from "../domain/constants"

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

export const SuccessResponse = {
	$id: 'SuccessResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
	},
	required: ['status'],
	additionalProperties: false
}

export const validationErrorResponse = {
	$id: 'ValidationErrorResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		code: { type: 'string', enum: VALIDATION_ERROR_CODES },
		message: { type: 'string' },
	},
	required: ['status', 'code', 'message'],
	additionalProperties: false
}

export const authTokenResponse = {
	$id: 'AuthTokenResponse',
	type: 'object',
	properties: {
		status: { type: 'string' },
		jwt: { type: 'string' }
	},
	required: ['status', 'jwt'],
	additionalProperties: false
}

export const authActionTokenResponse = {
	$id: 'AuthActionTokenResponse',
  type: 'object',
  properties: {
    status: { type: 'string' },
    actionToken: { type: 'string' }
  },
  required: ['status', 'actionToken'],
	additionalProperties: false
}
