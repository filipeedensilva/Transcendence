import { FastifyInstance, RouteOptions, FastifyRequest, FastifyReply, FastifyPluginCallback } from 'fastify';
import { User, LoginRequest, UserCreationError, PasswordSignupBody, OAuthSignupBody } from '../../domain/interfaces';
import { createUser, getAllUsers, getUserByEmail, getUserByID, getUserByUsername, getUserFullProfile, setUserAlias } from '../../db/utils';
import { LoginTypes, ValidationErrorCodes } from '../../domain/constants';
import { genSalt, hash, compare } from "bcrypt-ts";
import { getDb } from '../../db/db'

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
	url: '/auth/me',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'CurrentUserResponse#' } } },
	handler: (req, reply) => reply.send({ status: 'ok', user: req.user })
});

const getUserFullProfileOpts = (app: FastifyInstance): RouteOptions => ({
  method: 'GET',
  url: '/users/me/full',
  preHandler: [app.jwtAuth],
  // optional schema if/when you add JSON schema for this
  // schema: {
  //   response: {
  //     200: { $ref: 'UserFullProfileResponse#' },
  //     401: { $ref: 'ErrorResponse#' },
  //   },
  // },
  handler: (req: FastifyRequest, reply: FastifyReply) => {
    // jwtAuth already decoded the JWT; your colleague uses req.user in /auth/me
    const authUser = (req as any).user as { user_id: number } | undefined;
    if (!authUser) {
      return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
    }

    const data = getUserFullProfile(authUser.user_id);
    return reply.send({ status: 'ok', data });
  },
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

// Register new password user
const userPasswordRegisterOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/auth/passwordSignup',
	schema: {
		body: {
			type: 'object',
			required: ['username', 'email', 'password'],
			properties: {
				username: { type: 'string', minLength: 3, maxLength: 20 },
				email: { type: 'string', format: 'email' },
				password: { type: 'string' }
			},
			additionalProperties: false
		},
		    response: {
			    201: { $ref: 'AuthTokenResponse#' },
			    409: { $ref: 'DuplicateUserResponse#' },
			    400: { $ref: 'ValidationErrorResponse#'},
			    500: { $ref: 'ErrorResponse#' }
		    }
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const { username, email, password } = req.body as PasswordSignupBody;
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
			const loginType: LoginTypes = 'password';
			const saltRounds: number = 10;
			const salt = await genSalt(saltRounds);
			const securePassword = await hash(password, salt);
			const user: User = createUser(username, email, securePassword, loginType);
			// Issue session JWT and return token (no redirect)
			const jwtToken = app.jwt.sign(
				{ user_id: user.user_id, username: user.username, email: user.email, loginType: user.loginType },
				{ expiresIn: '1h' }
			);
			return reply
				.setCookie('jwt', jwtToken, {
					path: '/',
					httpOnly: true,
					secure: true,
					sameSite: 'strict',
					maxAge: 60 * 60,
				})
				.code(201)
				.send({ status: 'ok', jwt: jwtToken });
		} catch (error: unknown) {
			if (error instanceof UserCreationError) {
				return reply.code(409).send({ status: 'error', code: error.code, message: error.message });
			}
			return reply.code(500).send({ status: 'error', code: 'unknown', message: 'internal error' });
		}
	}
})

// Register new OAuth user
const userOAuthRegisterOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/auth/oauthSignup',
	schema: {
		body: {
			type: 'object',
			required: ['username', 'email', 'provider'],
			properties: {
				username: { type: 'string', minLength: 3, maxLength: 20 },
				email: { type: 'string', format: 'email' },
				provider: { type: 'string', enum: ['google','42'] }
			},
			additionalProperties: false
		},
		    response: {
			    201: { $ref: 'AuthTokenResponse#' },
			    409: { $ref: 'DuplicateUserResponse#' },
			    400: { $ref: 'ValidationErrorResponse#'},
			    500: { $ref: 'ErrorResponse#' }
		    }
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const { username, email, provider } = req.body as OAuthSignupBody;
		if (!username || !email || !provider) {
			const errorParam: string = !username ? 'username' : !email ? 'email' : 'provider';
			const errorCode: ValidationErrorCodes = 'credentials';
			return reply.code(400).send({
				status: 'error',
				code: errorCode,
				message: `${errorParam} is required`
			});
		}
		if (!['google','42'].includes(provider)) {
			return reply.code(400).send({
				status: 'error',
				code: 'loginType',
				message: 'Unsupported provider' });
		}
		try {
			const user: User = createUser(username, email, null, provider);
			// Issue session JWT and return token (no redirect)
			const jwtToken = app.jwt.sign(
				{ user_id: user.user_id, username: user.username, email: user.email, loginType: user.loginType },
				{ expiresIn: '1h' }
			);
			return reply
				.setCookie('jwt', jwtToken, {
					path: '/',
					httpOnly: true,
					secure: true,
					sameSite: 'strict',
					maxAge: 60 * 60,
				})
				.code(201)
				.send({ status: 'ok', jwt: jwtToken });
		} catch (error: unknown) {
			if (error instanceof UserCreationError) {
				return reply.code(409).send({ status: 'error', code: error.code, message: error.message });
			}
			return reply.code(500).send({ status: 'error', code: 'unknown', message: 'internal error' });
		}
	}
})

// Login existing user always with email: { email }
const userPasswordLoginOpts = (app: FastifyInstance): RouteOptions => ({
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
			    200: { $ref: 'AuthTokenResponse#' },
			    400: { $ref: 'ValidationErrorResponse#'},
			    404: { $ref: 'ErrorResponse#'},
			    500: { $ref: 'ErrorResponse#' }
		    }
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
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
		if (!user.password) {
			const errorCode: ValidationErrorCodes = 'credentials';
			return reply.code(400).send({
				status: 'error',
				code: errorCode,
				message: "User has no password"
			});
		}
		const correctPassword: boolean = await compare(password, user.password);
		if (!correctPassword) {
			const errorCode: ValidationErrorCodes = 'credentials';
			return reply.code(401).send({
				status: 'error',
				code: errorCode,
				message: 'Invalid password'
			});
		}
		// Issue session JWT for existing password user (no redirect)
		const jwtToken = app.jwt.sign(
			{ user_id: user.user_id, username: user.username, email: user.email, loginType: user.loginType },
			{ expiresIn: '1h' }
		);
		return reply
			.setCookie('jwt', jwtToken, {
				path: '/',
				httpOnly: true,
				secure: true,
				sameSite: 'strict',
				maxAge: 60 * 60,
			})
			.send({ status: 'ok', jwt: jwtToken });
	}
})

export const usersRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	// List users
	app.route(getAllUsersOpts(app));
	// Get by id
	app.route<{ Params: { id: string } }>(getUserByIdOpts);
	// Get by username
	app.route<{ Params: { username: string } }>(getUserByUsernameOpts);

	app.route(getCurrentUserOpts(app));
	app.route(getUserFullProfileOpts(app));

	app.route(userPasswordRegisterOpts(app));
	app.route(userPasswordLoginOpts(app));
	app.route(userOAuthRegisterOpts(app));

	app.route(updateMyAliasOpts(app))

	// Password logout
	app.post('/logout', (_request, reply) => {
		reply.clearCookie('jwt', {
			path: '/',
			httpOnly: true,
			secure: true,
			sameSite: 'strict',
		}).send({ status: 'ok', message: 'Logged out' });
	});

	done();
}

const updateMyAliasOpts = (app: FastifyInstance): RouteOptions => ({
  method: 'PATCH',
  url: '/users/me/alias',
  preHandler: [app.jwtAuth],
  schema: {
    body: {
      type: 'object',
      required: ['alias'],
      properties: {
        alias: { type: 'string' },
      },
      additionalProperties: false,
    },
    response: {
      200: { type: 'object' }, // or a proper $ref if you define one
    },
  },
  handler: (req: FastifyRequest, reply: FastifyReply) => {
    const { alias } = req.body as { alias: string }
    const userId = (req.user as any).user_id

    // empty string = clear alias
    const normalized = alias.trim()
    setUserAlias(userId, normalized === '' ? null : normalized)

    const profile = getUserFullProfile(userId)
    return reply.send({ status: 'ok', data: profile })
  },
})
