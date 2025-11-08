import { FastifyInstance, RouteShorthandOptions, FastifyRequest, FastifyReply } from 'fastify';
import { UserCreationRequest, User, LoginRequest  } from '../../domain/interfaces';
import { createUser, getAllUsers, getUserByEmail, getUserByID, getUserByUsername } from '../../db/utils';

// Options for get all users
const getAllUsersOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'AllUsersResponse#' },
		},
	},
	handler: (_req: FastifyRequest, reply: FastifyReply) => {
		reply.send({ status: 'ok', data: getAllUsers() });
	}
};

// Get user by ID
const getUserByIdOpts: RouteShorthandOptions = {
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
		reply.send({ status: 'ok', data: user });
	}
}

// Options for get user by username
const getUserByUsernameOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { username } = req.params as { username: string };
		const user = getUserByUsername(username);
		if (!user) {
			reply.code(404).send({ status: 'error', message: 'User not found' });
			return;
		}
		reply.send({ status: 'ok', data: user });
	}
}

// Register new user
const userRegisterOpts: RouteShorthandOptions = {
	schema: {
		body: {
			type: 'object',
			required: ['usernameParam'],
			properties: {
				usernameParam: { type: 'string' },
				emailParam: { type: 'string', format: 'email' },
			}
		},
		response: {
				201: { $ref: 'UserResponse#' },
				409: { $ref: 'DuplicateUserResponse#' },
				400: { $ref: 'ErrorResponse#' },
				500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { usernameParam, emailParam } = req.body as UserCreationRequest;
		if (!usernameParam || !emailParam) {
			const errorParam: String = !usernameParam ? 'username' : 'email';
			return reply.code(400).send({ status: 'error', message: `${errorParam} is required`});
		}
		try {
			const user: User = createUser(usernameParam, emailParam);
			reply.code(201).send({ status: 'ok', data: user });
		} catch (error: any) {
			if (error.name === 'UserCreationError') {
				reply.code(409).send({ status: 'error', code: error.code, message: error.message });
			} else {
				reply.code(500).send({ status: 'error', message: 'internal error' });
			}
		}
	}
}

// Login existing user always with email: { email }
const userLoginOpts: RouteShorthandOptions = {
	schema: {
		body: {
			type: 'object',
			required: ['email'],
			properties: {
				email: { type: 'string', format: 'email' },
			},
			additionalProperties: false
		},
		response: {
			200: { $ref: 'UserResponse#' },
			400: { $ref: 'ErrorResponse#'},
			404: { $ref: 'ErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { email } = req.body as LoginRequest;
		if (!email) {
			return reply.code(400).send({ status: 'error', message: 'email is required' });
		}
		const user: User | null = getUserByEmail(email);
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'User not found' });
		}
		return reply.send({ status: 'ok', data: user });
	}
}

export function usersRoutes (app: FastifyInstance, _options: any, done: () => void) {
	// List users
	app.get('/users', getAllUsersOpts);
	// Get by id
	app.get<{ Params: { id: string } }>('/users/id/:id', getUserByIdOpts);
	// Get by username
	app.get<{ Params: { username: string } }>('/users/username/:username', getUserByUsernameOpts);

	app.post('/auth/register', userRegisterOpts);
	app.post('/auth/login', userLoginOpts);

	done();
}
