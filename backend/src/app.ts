import Fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';
import { indexRoutes } from './routes/index';
import { testInfoResponse, errorResponse, validationErrorResponse } from './routes/indexSchemas';
import { getAllTournamentsResponse, tournamentSchema, getTournamentResponse } from './routes/tournaments/tournamentSchemas';
import { userSchema, getAllUsersResponse, getUserResponse, duplicateUserResponse } from './routes/users/userSchemas';
import { tournamentRoutes } from './routes/tournaments/tournamentRoutes';
import { usersRoutes } from './routes/users/userRoutes';
import { newGoogleUserInfo, noUserResponse, getGoogleUserResponse } from './routes/auth/authGoogleSchemas';
import { googleAuthRoutes } from './routes/auth/authGoogleRoutes';

dotenv.config();

type BuildOptions = {
	logger?: boolean;
};

export function buildApp(options: BuildOptions = {}): FastifyInstance {
	const app = Fastify({ logger: options.logger ?? false });

	const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'https://localhost';

	// CORS Configuration
	app.register(cors, {
		origin: ALLOWED_ORIGIN,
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

	//TODO change secret when not in env
	app.register(cookie, {
		secret: process.env.COOKIE_SECRET || 'secretCookiekey'
	})

	// TODO change secret if no env
	app.register(jwt, {
		secret: process.env.JWT_SECRET || 'secretJWTkey'
	});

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

	// Schemas
	app.addSchema(userSchema);
	app.addSchema(tournamentSchema);
	app.addSchema(getAllTournamentsResponse);
	app.addSchema(getTournamentResponse);
	app.addSchema(getAllUsersResponse);
	app.addSchema(getUserResponse);
	app.addSchema(errorResponse);
	app.addSchema(testInfoResponse);
	app.addSchema(validationErrorResponse);
	app.addSchema(duplicateUserResponse);
	app.addSchema(newGoogleUserInfo);
	app.addSchema(noUserResponse);
	app.addSchema(getGoogleUserResponse);

	// Routes
	app.register(indexRoutes);
	app.register(tournamentRoutes);
	app.register(usersRoutes);
	app.register(googleAuthRoutes, {prefix: '/auth'});

	return app;
}
