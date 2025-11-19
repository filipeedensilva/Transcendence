import { FastifyInstance, RouteOptions, FastifyRequest, FastifyReply, FastifyPluginCallback } from 'fastify';
import { UserCreationRequest, User, LoginRequest, UserCreationError  } from '../../domain/interfaces';
import { createUser, getAllUsers, getUserByEmail, getUserByID, getUserByUsername } from '../../db/utils';
import { LoginTypes, ValidationErrorCodes } from '../../domain/constants';

// // Options for get all users
const getAllUsersOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'AllUsersResponse#' } } },
	handler: (_req, reply) => reply.send({ status: 'ok', data: getAllUsers() })
});

const getCurrentUserOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/me',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'CurrentUserResponse#' } } },
	handler: (req, reply) => reply.send({ status: 'ok', user: req.user })
});

// Get user by ID
const getUserByIdOpts: RouteOptions = {
	method: 'GET',
	url: '/users/id/:id',
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { id } = req.params as { id: string };
		const user = getUserByID(Number(id));
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'User not found' });
		}
		return reply.send({ status: 'ok', data: user });
	}
}

// Options for get user by username
const getUserByUsernameOpts: RouteOptions = {
	method: 'GET',
	url: '/users/username/:username',
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { username } = req.params as { username: string };
		const user = getUserByUsername(username);
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'User not found' });
		}
		return reply.send({ status: 'ok', data: user });
	}
}

// Register new user
const userPasswordRegisterOpts: RouteOptions = {
	method: 'POST',
	url: '/auth/passwordSignup',
	schema: {
		body: {
			type: 'object',
			required: ['username', 'email', 'password'],
			properties: {
				username: {
					type: 'string',
					minLength: 3,
					maxLength: 20,
				},
				email: { type: 'string', format: 'email' },
				password: { type: 'string' }
			},
			additionalProperties: false
		},
		response: {
				201: { $ref: 'UserResponse#' },
				409: { $ref: 'DuplicateUserResponse#' },
				400: { $ref: 'ValidationErrorResponse#'},
				500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { username, email, password } = req.body as UserCreationRequest;
		if (!username || !email || !password) {
			const errorParam: string = !username ? 'username' : !email ? 'email' : 'loginType';
			const errorCode: ValidationErrorCodes = 'credentials';
			return reply.code(400).send({
				status: 'error',
				code: errorCode,
				message: `${errorParam} is required`
			});
		}
		try {
			console.log(username);
			const loginType: LoginTypes = 'password';
			const user: User = createUser(username, email, password, loginType);
			return reply.code(201).send({ status: 'ok', data: user });
		} catch (error: unknown) {
			if (error instanceof UserCreationError) {
				return reply.code(409).send({ status: 'error', code: error.code, message: error.message });
			}
			return reply.code(500).send({ status: 'error', code: 'unknown', message: 'internal error' });
		}
	}
}

// Login existing user always with email: { email }
const userPasswordLoginOpts: RouteOptions = {
	method: 'POST',
	url: '/auth/login',
	schema: {
		body: {
			type: 'object',
			required: ['email', 'password'],
			properties: {
				email: { type: 'string', format: 'email' },
				password: { type: 'string'},
			},
			additionalProperties: false
		},
		response: {
			200: { $ref: 'UserResponse#' },
			400: { $ref: 'ValidationErrorResponse#'},
			404: { $ref: 'ErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { email, password } = req.body as LoginRequest;
		if (!email || !password) {
			const errorParam: string = !email ? 'email' : 'password';
			const errorCode: ValidationErrorCodes = 'credentials';
			return reply.code(400).send({
				status: 'error',
				code: errorCode,
				message: `${errorParam} is required`
			});
		}
		const user: User | null = getUserByEmail(email);
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'User not found' });
		}
		if (user.loginType !== 'password') {
			const errorCode: ValidationErrorCodes = 'loginType';
			return reply.code(400).send({
				status: 'error',
				code: errorCode,
				message: "Invalid login method for this account. Use the account's configured provider."
			});
		}
		return reply.send({ status: 'ok', data: user });
	}
}

export const usersRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	// List users
	app.route(getAllUsersOpts(app));
	// Get by id
	app.route<{ Params: { id: string } }>(getUserByIdOpts);
	// Get by username
	app.route<{ Params: { username: string } }>(getUserByUsernameOpts);

	app.route(getCurrentUserOpts(app));

	app.route(userPasswordRegisterOpts);
	app.route(userPasswordLoginOpts);

	done();
}
