// App and plugins
import Fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import fastifyCookie from '@fastify/cookie';
import fastifyOauth2 from '@fastify/oauth2';
import websocket from '@fastify/websocket';
import multipart from '@fastify/multipart';
import jwtAuthPlugin from './plugins/jwtPlugin'
import twoFactorAuth from './plugins/twoFactorAuth';
// Schemas and Routes
import { testInfoResponse, errorResponse, validationErrorResponse, authTokenResponse, SuccessResponse, authActionTokenResponse } from './routes/indexSchemas';
import { indexRoutes } from './routes/index';
import { getAllTournamentsResponse, tournamentSchema, getTournamentResponse } from './routes/tournaments/tournamentSchemas';
import { tournamentRoutes } from './routes/tournaments/tournamentRoutes';
import { userSchema, getAllUsersResponse, getUserResponse, duplicateUserResponse, getCurrentUserResponse, getAllUsersListResponse } from './routes/users/userSchemas';
import { usersRoutes } from './routes/users/userRoutes';
import { friendErrorResponse, friendRequestSchema, friendsSchema, getAllUserFriendRequestsResponse, getAllUserFriendsResponse, getFriendRequestResponse, getFriendsResponse } from './routes/friends/friendsSchemas';
import { userFriendsRoutes } from './routes/friends/friendsRoutes';
import { matchSchema, getMatchResponse, getAllMatchesResponse } from './routes/matches/matchesSchema';
import { matchesRoutes } from './routes/matches/matchesRoutes';
import { googleAuthRoutes } from './routes/auth/authGoogleRoutes';
import { fortyTwoAuthRoutes } from './routes/auth/auth42Routes';
import { gameRoutes } from './routes/game/gameRoutes';
import { twoFactorAuthRoutes } from './routes/auth/twoFactorAuthRoutes';
import { getOnlineStatusResponse, userOnlineSchema } from './routes/presence/presenceSchemas';
import { presenceRoutes } from './routes/presence/presenceRoutes';

const FILE_UPLOAD_SIZE_LIMIT: number = 5 * 1024 * 1024;

type BuildOptions = {
	logger?: boolean;
};

export function buildApp(options: BuildOptions = {}): FastifyInstance {testInfoResponse
	const app = Fastify({
		logger: options.logger ?? false,
	});

	const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://localhost:1025';

	// Websocket
	app.register(websocket);

	// CORS Configuration
	app.register(cors, {
		origin: true,
		credentials: true,
		methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
	});

	// Rate Limiting
	app.register(rateLimit, {
		max: 100,
		timeWindow: '1 minute',
		cache: 10000,
		allowList: ['127.0.0.1'],
		redis: undefined,
		skipOnError: true
	});

	// TODO change secret when not in env
	app.register(fastifyCookie, {
		secret: process.env.COOKIE_SECRET || 'secretCookiekey'
	});

	app.register(jwtAuthPlugin);
	app.register(twoFactorAuth);

	// ORIGIN/REFERER Validation for POST/PUT/DELETE
	app.addHook('preHandler', async (request: FastifyRequest, reply: FastifyReply) => {
		// Skip validation in non-production unless STRICT_ORIGIN_CHECK is enabled
		const strictMode = process.env.STRICT_ORIGIN_CHECK === 'true';
		if (process.env.NODE_ENV !== 'production' && !strictMode) {
			return;
		}

		if (['POST', 'PUT', 'DELETE'].includes(request.method)) {
			const origin = request.headers.origin;
			const referer = request.headers.referer;

			const isValidOrigin =
				origin?.startsWith(ALLOWED_ORIGIN) ||
					referer?.startsWith(ALLOWED_ORIGIN);

			if (!isValidOrigin) {
				app.log.warn({
					method: request.method,
					url: request.url,
					origin,
					referer,
					ip: request.ip
				}, 'Blocked request from invalid origin');

				return reply.code(403).send({
					status: 'error',
					message: 'Forbidden: Invalid origin'
				});
			}
		}
	});

	// Build a safe default callback URI if env is missing
	const fortyTwoCallbackUri: string = (
		process.env.FORTYTWO_REDIRECT_URI &&
		process.env.FORTYTWO_REDIRECT_URI.trim().length > 0
	)
		? process.env.FORTYTWO_REDIRECT_URI
		: `${ALLOWED_ORIGIN.replace(/\/$/, '')}/auth/42/callback`;

	// Fail fast if critical OAuth env vars are missing
	if (!process.env.FORTYTWO_CLIENT_ID || !process.env.FORTYTWO_CLIENT_SECRET) {
		throw new Error('Missing FORTYTWO_CLIENT_ID or FORTYTWO_CLIENT_SECRET');
	}

	const fortyTwoClientId: string = process.env.FORTYTWO_CLIENT_ID;
	const fortyTwoClientSecret: string = process.env.FORTYTWO_CLIENT_SECRET;

	app.register(fastifyOauth2, {
		// Name must start with 'oauth2' + Capital letter to satisfy TS augmentation pattern
		name: 'oauth2FortyTwo',
		credentials: {
			client: {
				id: fortyTwoClientId,
				secret: fortyTwoClientSecret
			},
			auth: {
				authorizeHost: 'https://api.intra.42.fr',
				authorizePath: '/oauth/authorize',
				tokenHost: 'https://api.intra.42.fr',
				tokenPath: '/oauth/token',
			},
		},
		scope: ['public'],
		startRedirectPath: '/auth/42',
		callbackUri: fortyTwoCallbackUri,
	});

	app.register(multipart, {
		limits: {
			fieldNameSize: 100,
			fieldSize: 100,
			fileSize: FILE_UPLOAD_SIZE_LIMIT,
			files: 1
		}
	})

// Schemas
	// Users
	app.addSchema(userSchema);
	app.addSchema(getUserResponse);
	app.addSchema(getCurrentUserResponse);
	app.addSchema(getAllUsersResponse);
	app.addSchema(getAllUsersListResponse);
	app.addSchema(duplicateUserResponse);
	// Friends
	app.addSchema(friendRequestSchema);
	app.addSchema(getFriendRequestResponse);
	app.addSchema(getAllUserFriendRequestsResponse);
	app.addSchema(friendsSchema);
	app.addSchema(getFriendsResponse);
	app.addSchema(getAllUserFriendsResponse);
	app.addSchema(friendErrorResponse);
	// Tournaments
	app.addSchema(tournamentSchema);
	app.addSchema(getTournamentResponse);
	app.addSchema(getAllTournamentsResponse);
	// Matches
	app.addSchema(matchSchema);
	app.addSchema(getMatchResponse);
	app.addSchema(getAllMatchesResponse);
	// Auth
	app.addSchema(authTokenResponse);
	// General
	app.addSchema(testInfoResponse);
	app.addSchema(errorResponse);
	app.addSchema(SuccessResponse);
	app.addSchema(validationErrorResponse);
	app.addSchema(authActionTokenResponse);
	// Presence
	app.addSchema(userOnlineSchema);
	app.addSchema(getOnlineStatusResponse);

	// Routes
	app.register(indexRoutes);
	app.register(usersRoutes);
	app.register(userFriendsRoutes);
	app.register(tournamentRoutes);
	app.register(matchesRoutes);
	app.register(googleAuthRoutes, {prefix: '/auth'});
	app.register(fortyTwoAuthRoutes, {prefix: '/auth'});
	app.register(twoFactorAuthRoutes);
	app.register(gameRoutes);
	app.register(presenceRoutes);

	return app;
}
