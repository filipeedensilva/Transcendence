import Fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import fastifyCookie from '@fastify/cookie';
import jwtAuthPlugin from './plugins/jwtPlugin'
import fastifyOauth2 from '@fastify/oauth2';
import { indexRoutes } from './routes/index';
import { testInfoResponse, errorResponse, validationErrorResponse, authTokenResponse, SuccessResponse, authActionTokenResponse } from './routes/indexSchemas';
import { getAllTournamentsResponse, tournamentSchema, getTournamentResponse } from './routes/tournaments/tournamentSchemas';
import { userSchema, getAllUsersResponse, getUserResponse, duplicateUserResponse, getCurrentUserResponse, getAllUsersListResponse } from './routes/users/userSchemas';
import { tournamentRoutes } from './routes/tournaments/tournamentRoutes';
import { usersRoutes } from './routes/users/userRoutes';
import { matchesRoutes } from './routes/matches/matchesRoutes';
import { matchSchema, getMatchResponse, getAllMatchesResponse } from './routes/matches/matchesSchema';
// import { newGoogleUserInfo, noUserResponse } from './routes/auth/authGoogleSchemas';
import { googleAuthRoutes } from './routes/auth/authGoogleRoutes';
import { fortyTwoAuthRoutes } from './routes/auth/auth42Routes';
import websocket from '@fastify/websocket';
import { gameRoutes } from './routes/game/gameRoutes';
import twoFactorAuth from './plugins/twoFactorAuth';
import { twoFactorAuthRoutes } from './routes/auth/twoFactorAuthRoutes';
import { friendErrorResponse, friendRequestSchema, friendsSchema, getAllUserFriendRequestsResponse, getAllUserFriendsResponse, getFriendRequestResponse, getFriendsResponse } from './routes/friends/friendsSchemas';
import { userFriendsRoutes } from './routes/friends/friendsRoutes';



type BuildOptions = {
	logger?: boolean;
};

export function buildApp(options: BuildOptions = {}): FastifyInstance {
	const app = Fastify({ logger: options.logger ?? false });

	const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://localhost';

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

	// Schemas
	app.addSchema(userSchema);
	app.addSchema(getUserResponse);
	app.addSchema(getCurrentUserResponse);
	app.addSchema(getAllUsersResponse);
	app.addSchema(getAllUsersListResponse);
	app.addSchema(duplicateUserResponse);
	app.addSchema(friendRequestSchema);
	app.addSchema(getFriendRequestResponse);
	app.addSchema(getAllUserFriendRequestsResponse);
	app.addSchema(friendsSchema);
	app.addSchema(getFriendsResponse);
	app.addSchema(getAllUserFriendsResponse);
	app.addSchema(friendErrorResponse);
	app.addSchema(tournamentSchema);
	app.addSchema(getTournamentResponse);
	app.addSchema(getAllTournamentsResponse);
	app.addSchema(matchSchema);
	app.addSchema(getMatchResponse);
	app.addSchema(getAllMatchesResponse);
	app.addSchema(testInfoResponse);
	app.addSchema(authTokenResponse);
	app.addSchema(errorResponse);
	app.addSchema(SuccessResponse);
	app.addSchema(validationErrorResponse);
	app.addSchema(authActionTokenResponse);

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

	return app;
}
