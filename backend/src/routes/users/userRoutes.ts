import { FastifyInstance, RouteOptions, FastifyRequest, FastifyReply, FastifyPluginCallback } from 'fastify';
import { jwtCookieOpts } from '../../plugins/jwtPlugin';
import { User, LoginRequest, UserCreationError, PasswordSignupBody, OAuthSignupBody } from '../../domain/interfaces';
import { createUser, getAllUsers, getUserByEmail, getUserByID, getUserByUsername, getUserFullProfile, updateUserAlias, updateUserUsername, updateUserPassword } from '../../db/utilsUser';
import { LoginTypes, ValidationErrorCodes } from '../../domain/constants';
import { genSalt, hash, compare } from "bcrypt-ts";
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

const getAllUsersOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'AllUsersResponse#' } } },
	handler: (_req: FastifyRequest, reply: FastifyReply) => reply.send({ status: 'ok', data: getAllUsers() })
});

const getAllUsersListOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users/list',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'AllUsersListResponse#' } } },
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		// Get all users from DB
		const allUsers: User[] = getAllUsers();

		// Get search string from query params, default to empty string
		const search: string = (req.query as any)?.search ?? '';

		// Get current user's username from JWT
		const currentUsername: string = (req.user as any)?.username;

		// Map to usernames only
		const allUsernames: string[] = allUsers.map(u => u.username);

		// Exclude current user
		const otherUsernames: string[] = allUsernames.filter(username => username !== currentUsername);

		// Filter by search string (case-insensitive, partial match)
		const filteredUsernames: string[] = search
			? otherUsernames.filter(username => username.toLowerCase().includes(search))
			: otherUsernames;

		// Send response
		reply.send({ status: 'ok', data: filteredUsernames });
	}
});

const getCurrentUserOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/auth/me',
	preHandler: [app.jwtAuth],
	config: {
		rateLimit: {
			max: 50,
			timeWindow: '1 minute',
			keyGenerator: (req: FastifyRequest) => String((req.user as any)?.user_id ?? req.ip)
		}
	},
	schema: {
		response: {
			200: { $ref: 'CurrentUserResponse#' },
			401: { $ref: 'ErrorResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const userId = (req as any)?.user?.user_id;
		if (!userId) {
			return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
		}

		const user = getUserByID(Number(userId));
		if (!user) {
			reply.clearCookie('jwt', { path: '/' });
			return reply.code(404).send({ status: 'error', message: 'User not found' });
		}
		return reply.send({ status: 'ok', user });
	}
});

const getUserFullProfileOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users/me/full',
	preHandler: [app.jwtAuth],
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
const getUserByIdOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users/id/:id',
	preHandler: [app.jwtAuth],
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
});

// Options for get user by username
const getUserByUsernameOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users/username/:username',
	preHandler: [app.jwtAuth],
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
});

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
				{
					user_id: user.user_id,
					username: user.username,
					alias: user.alias,
					email: user.email,
					loginType: user.loginType,
					twoFAEnabled: user.twoFAEnabled
				},
				{ expiresIn: '1d' }
			);
			return reply.setCookie('jwt', jwtToken, jwtCookieOpts).send({ status: 'ok', jwt: jwtToken });
		} catch (error: unknown) {
			if (error instanceof UserCreationError) {
				return reply.code(409).send({ status: 'error', code: error.code, message: error.message });
			}
			return reply.code(500).send({ status: 'error', message: 'internal error' });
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
				{
					user_id: user.user_id,
					username: user.username,
					alias: user.alias,
					email: user.email,
					loginType: user.loginType,
					twoFAEnabled: user.twoFAEnabled
				},
				{ expiresIn: '1d' }
			);
			return reply.setCookie('jwt', jwtToken, jwtCookieOpts).send({ status: 'ok', jwt: jwtToken });
		} catch (error: unknown) {
			if (error instanceof UserCreationError) {
				return reply.code(409).send({ status: 'error', code: error.code, message: error.message });
			}
			return reply.code(500).send({ status: 'error', message: 'internal error' });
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
			200: {
				oneOf: [
					{ $ref: 'AuthTokenResponse#' }, // normal login
					{
						type: 'object',
						properties: {
							status: { type: 'string' },       // "2fa_required"
							tempToken: { type: 'string' }
						},
						required: ['status', 'tempToken']
					}
				]
			},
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
			return reply.code(400).send({
				status: 'error',
				code: errorCode,
				message: 'Invalid password'
			});
		}
		if (user.twoFAEnabled) {
			const tempToken = app.jwt.sign(
				{ user_id: user.user_id, username: user.username, alias: user.alias, needs2FA: true },
				{ expiresIn: '5m' }
			);
			return reply.code(200).send({ status: "2fa_required", tempToken });
		}
		// Issue session JWT for existing password user (no redirect)
		const jwtToken = app.jwt.sign(
			{ user_id: user.user_id, username: user.username, alias: user.alias, email: user.email, loginType: user.loginType, twoFAEnabled: user.twoFAEnabled },
			{ expiresIn: '1d' }
		);
		return reply.setCookie('jwt', jwtToken, jwtCookieOpts).send({ status: 'ok', jwt: jwtToken });
	}
})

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
			200: { type: 'object' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { alias } = req.body as { alias: string };
		const userId = (req.user as any).user_id;

		const normalized = alias.trim() === '' ? null : alias.trim();
		updateUserAlias(userId, normalized);

		const profile = getUserFullProfile(userId)
		return reply.send({ status: 'ok', data: profile })
	},
})

const updateMyUsernameOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'PATCH',
	url: '/users/me/username',
	preHandler: [app.jwtAuth],
	schema: {
		body: {
			type: 'object',
			required: ['username'],
			properties: {
				username: { type: 'string' }
			},
			additionalProperties: false,
		},
		response: {
			200: {
				type: 'object',
				properties: {
					status: { type: 'string' },
					username: { type: 'string' },
				},
			},
			400: { $ref: 'ErrorResponse#' },
			409: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { username } = req.body as {username: string};
		const userId = (req.user as any).user_id;

		try {
			const trimmedUsername = username.trim();

			if (trimmedUsername.length === 0) {
				return reply.code(400).send({ status: 'error', message: "Invalid username" });
			}

			updateUserUsername(userId, trimmedUsername);
			return reply.code(200).send({ status: 'ok', username: trimmedUsername });
		} catch (error: unknown) {
			const err = error as { code?: string; message?: string };
			const errorCode: string = String(err?.code ?? '');
			const errorMessage: string = String(err?.message ?? '');
			if (errorCode === 'SQLITE_CONSTRAINT_UNIQUE') {
				if (errorMessage.includes("users.username")) {
					return reply.code(409).send({ status: 'error', message: 'Username already exists' });
				}
			}
			return reply.code(500).send({ status: 'error', message: errorMessage || 'Server error' });
		}
	}
})

const updateMyPasswordOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'PATCH',
	url: '/users/me/password',
	preHandler: [app.jwtAuth],
	schema: {
		body: {
			type: 'object',
			required: ['oldPassword', 'newPassword'],
			properties: {
				oldPassword: { type: 'string' },
				newPassword: { type: 'string' },
			},
			additionalProperties: false,
		},
		response: {
			200: {
				type: 'object',
				properties: { status: { type: 'string' } },
			},
			400: { $ref: 'ErrorResponse#' },
			401: { $ref: 'ErrorResponse#' },
			403: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const { oldPassword, newPassword } = req.body as { oldPassword: string, newPassword: string };
		const userId = (req.user as any).user_id;

		const user: User | null = getUserByID(userId);
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'User not found' });
		}
		if (!user.password || user.loginType !== 'password') {
			return reply.code(401).send({ status: 'error', message: 'User does not have password account' });
		}
		if (user.twoFAEnabled) {
			const actionToken = req.headers["x-action-token"];
			if (!actionToken) {
				return reply.code(403).send({ status: 'error', message: '2FA verification required' });
			}
			if (Array.isArray(actionToken)) {
				return reply.code(400).send({ status: "error", message: "2FA required" });
			}
			const decoded = app.jwt.verify(actionToken);
			if (typeof decoded !== 'object' || !('allowAction' in decoded) || !decoded.allowAction) {
				return reply.code(403).send({ status: 'error', message: 'Invalid or expired 2FA action token'});
			}
			if (!decoded.allowAction)
				return reply.code(403).send({ status: 'error', message: 'Invalid or expired 2FA action token'});
		}

		try {
			const valid: boolean = await compare(oldPassword, user.password);
			if (!valid) {
				return reply.code(400).send({ status: 'error', message: 'Password is incorrect' });
			}
			const salt = await genSalt(10);
			const securePassword = await hash(newPassword, salt);

			updateUserPassword(userId, securePassword);
			return reply.code(200).send({ status: 'ok' });
		} catch {
			return reply.code(500).send({ status: 'error', message: 'Server error' });
		}
	}
})

export const updateMyAvatarOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/users/me/avatar',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: {
				type: 'object',
				required: ['status'],
				properties: {
					status: { type: 'string' }
				},
				additionalProperties: false,
			},
			400: { $ref: 'ErrorResponse#' },
			401: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const userId = (req.user as any).user_id;
		if (!userId) {
			return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
		}

		try {
			// Get the uploaded file (field name is 'avatar')
			const data = await req.file();

			if (!data) {
				return reply.code(400).send({ status: 'error', message: 'No file uploaded' });
			}

			// Validate file type (must be an image)
			const mimeType = data.mimetype;
			if (!mimeType.startsWith('image/')) {
				return reply.code(400).send({ status: 'error', message: 'File must be an image' });
			}

			// Convert to buffer
			const buffer = await data.toBuffer();

			const uploadsDir = path.join(__dirname, '../../../sqlite/avatars');

			// Ensure directory exists
			await fs.mkdir(uploadsDir, { recursive: true });

			// Resize image to 400x400 and convert to webp for optimal storage
			const resizedBuffer = await sharp(buffer)
				.resize(400, 400, { fit: 'cover' })
				.webp({ quality: 85 })
				.toBuffer();

			// Save with userId as filename
			const filename = `${userId}.webp`;
			const filepath = path.join(uploadsDir, filename);
			await fs.writeFile(filepath, resizedBuffer);

			return reply.send({ status: 'ok' });
		} catch (error) {
			// console.error('Avatar upload error:', error);
			return reply.code(500).send({ status: 'error', message: 'Failed to upload avatar' });
		}
	},
})

const getUserAvatarOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users/me/avatar',
	preHandler: [app.jwtAuth],
	config: {
		rateLimit: {
			max: 50,
			timeWindow: '1 minute',
			keyGenerator: (req: FastifyRequest) => String((req.user as any)?.user_id ?? req.ip)
		}
	},
	schema: {
		response: {
			200: { type: 'string' },
			401: { $ref: 'ErrorResponse#' },
			404: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' }
		},
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const userId = (req as any)?.user?.user_id;
		if (!userId) {
			return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
		}
		try {
			const avatarDir = path.join(__dirname, '../../../sqlite/avatars');
			const filepath = path.join(avatarDir, `${userId}.webp`);
			try {
				await fs.access(filepath);
				const stream = require('fs').createReadStream(filepath);
				return reply
					.type('image/webp')
					.header('Cache-Control', 'private, max-age=3600') // Set one hour cache
					.send(stream);
			} catch {
				return reply.code(404).send({ status: 'error', message: 'Avatar not found' });
			}
		} catch (error) {
			req.log.error({ err: error }, 'Failed to serve avatar');
			return reply.code(500).send({ status: 'error', message: 'Failed to load avatar' });
		}
	},
});

const getUserAvatarByIdOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/users/:userId/avatar',
	preHandler: [app.jwtAuth],
	config: {
		rateLimit: {
			max: 120,
			timeWindow: '1 minute',
			keyGenerator: (req: FastifyRequest) => String((req.user as any)?.user_id ?? req.ip)
		}
	},
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			400: { $ref: 'ErrorResponse#' },
			404: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const { userId } = (req.params as any);
		const id = Number(userId);
		if (!Number.isFinite(id)) {
			return reply.code(400).send({ status: 'error', message: 'Invalid userId' });
		}

		try {
			const avatarDir = path.join(__dirname, '../../../sqlite/avatars');
			const filepath = path.join(avatarDir, `${id}.webp`);

			try {
				await fs.access(filepath);
				const stream = require('fs').createReadStream(filepath);
				return reply
					.type('image/webp')
					.header('Cache-Control', 'private, max-age=3600') // Set one hour cache
					.send(stream);
			} catch {
				return reply.code(404).send({ status: 'error', message: 'Avatar not found' });
			}
		} catch (error) {
			req.log.error({ err: error }, 'Failed to serve avatar');
			return reply.code(500).send({ status: 'error', message: 'Failed to load avatar' });
		}
	},
});


const deleteMyAvatarOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'DELETE',
	url: '/users/me/avatar',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: {
				type: 'object',
				required: ['status'],
				properties: { status: { type: 'string' } },
				additionalProperties: false,
			},
			401: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const userId = (req.user as any).user_id;
		if (!userId) {
			return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
		}

		try {
			const avatarDir = path.join(__dirname, '../../../sqlite/avatars');
			const fp = path.join(avatarDir, `${userId}.webp`);
			try {
				await fs.unlink(fp);
			} catch {
			}

			return reply.send({ status: 'ok' });
		} catch (error) {
			req.log.error({ err: error }, 'Failed to delete avatar');
			return reply.code(500).send({ status: 'error', message: 'Failed to delete avatar' });
		}
	},
});

export const usersRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	// List users
	app.route(getAllUsersOpts(app));
	app.route(getAllUsersListOpts(app));
	// Get by id
	app.route(getUserByIdOpts(app));
	// Get by username
	app.route(getUserByUsernameOpts(app));

	app.route(getCurrentUserOpts(app));
	app.route(getUserFullProfileOpts(app));

	// Signup and login
	app.route(userPasswordRegisterOpts(app));
	app.route(userPasswordLoginOpts(app));
	app.route(userOAuthRegisterOpts(app));

	app.route(updateMyAliasOpts(app));
	app.route(updateMyUsernameOpts(app));
	app.route(updateMyPasswordOpts(app));
	app.route(updateMyAvatarOpts(app));
	app.route(getUserAvatarOpts(app));
	app.route(getUserAvatarByIdOpts(app));
	app.route(deleteMyAvatarOpts(app));

	app.setErrorHandler((error, _request, reply) => {
		// Fastify validation error
		if (error.validation) {
			return reply.status(400).send({
				status: 'error',
				message: error.message || 'Validation error'
			});
		}
		// Default error handler
		return reply.send(error);
	});

	done();
}
