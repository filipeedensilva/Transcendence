import { FastifyInstance, FastifyPluginCallback, FastifyReply, FastifyRequest, RouteOptions } from 'fastify';
import { getAllUsers, getUserByID, updateUserAlias } from '../../db/utilsUser';
import { createTournament, getAllTournaments, isValidTournamentSize } from '../../db/utilsTournament';
import { VALID_TOURNAMENT_SIZES, ValidTournamentSize } from '../../domain/constants';
import { getMatchesByTournament } from '../../db/utilsMatches';
import path from 'path';
import fs from 'fs/promises';
import { Tournament, User } from '../../domain/interfaces';

type ApiKeyType = 'public' | 'admin';
const rateLimitRead = {
	config: {
		rateLimit: {
			max: 60,
			timeWindow: '1 minute',
			keyGenerator: (req: FastifyRequest) => (req.headers['x-api-key'] as string) || req.ip
		}
	}
};
const rateLimitWrite = {
	config: {
		rateLimit: {
			max: 10,
			timeWindow: '1 minute',
			keyGenerator: (req: FastifyRequest) => (req.headers['x-api-key'] as string) || req.ip
		}
	}
};

function apiKeyAuth(type: ApiKeyType): (req: FastifyRequest, reply: FastifyReply) => Promise<void> {
	return async (req, reply) => {
		const headerKey = req.headers['x-api-key'] as string | undefined;
		const publicKey = process.env.PUBLIC_API_KEY;
		const adminKey = process.env.PUBLIC_ADMIN_API_KEY;

		if (!headerKey) {
			req.log.warn({ ip: req.ip, url: req.url }, 'API unauthorized'); // TODO DELETE
			return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
		}
		if (type === 'admin') {
			if (!adminKey || headerKey !== adminKey) {
				req.log.warn({ ip: req.ip, url: req.url }, 'Public API unauthorized'); // TODO DELETE
				return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
			}
			return;
		}
		if (type === 'public') {
			if (!publicKey && !adminKey) {
				req.log.warn({ ip: req.ip, url: req.url }, 'Public API unauthorized'); // TODO DELETE
				return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
			}
			if (headerKey !== publicKey && headerKey !== adminKey) {
				req.log.warn({ ip: req.ip, url: req.url }, 'Public API unauthorized'); // TODO DELETE
				return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
			}
		}
	};
}

const getAllUsersApiOpts = (): RouteOptions => ({
	method: 'GET',
	url: '/public/users',
	preHandler: [apiKeyAuth('public')],
	config: rateLimitRead.config,
	schema: {
		tags: ['Public API'],
		response: {
			200: { $ref: 'AllUsersPublicApiResponse#' }
		}
	},
	handler: (_req: FastifyRequest, reply: FastifyReply) => {
		// Map to public-safe shape to avoid leaking internal fields
		const data = getAllUsers().map(u => ({
			user_id: u.user_id,
			username: u.username,
			alias: u.alias ?? null,
			email: u.email,
			created_at: u.created_at,
		}));
		reply.send({ status: 'ok', data })
	}
});

const getAllTournamentsApiOpts = (): RouteOptions => ({
	method: 'GET',
	url: '/public/tournaments',
	preHandler: [apiKeyAuth('public')],
	config: rateLimitRead.config,
	schema: {
		tags: ['Public API'],
		response: {
			200: { $ref: 'AllTournamentsResponse#' },
		},
	},
	handler: (_req: FastifyRequest, reply: FastifyReply) => {
		return reply.send({ status: 'ok', data: getAllTournaments() });
	}
});

const getTournamentMatchesApiOpts = (): RouteOptions => ({
	method: 'GET',
	url: '/public/tournaments/:id/matches',
	preHandler: [apiKeyAuth('public')],
	config: rateLimitRead.config,
	schema: {
		tags: ['Public API'],
		params: {
			type: 'object',
			required: ['id'],
			properties: { id: { type: 'integer' } },
			additionalProperties: false,
		},
		response: {
			200: { $ref: 'AllMatchesResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { id } = req.params as { id: string };
		const matches = getMatchesByTournament(Number(id));
		if (!matches || matches.length === 0) {
			return reply.code(404).send({ status: 'error', message: 'No matches found' });
		}
		return reply.send({ status: 'ok', data: matches });
	}
});

const tournamentRegisterApiOpts = (): RouteOptions => ({
	method: 'POST',
	url: '/public/tournaments/register',
	preHandler: [apiKeyAuth('admin')],
	config: rateLimitWrite.config,
	schema: {
		tags: ['Public API'],
		body: {
			type: 'object',
			required: ['tournamentName', 'size'],
			properties: {
				tournamentName: { type: 'string' },
				size: { type: 'integer', enum: [...VALID_TOURNAMENT_SIZES] },
			}
		},
		response: {
			201: { $ref: 'TournamentResponse#' },
			400: { $ref: 'ValidationErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { tournamentName, size } = req.body as { tournamentName: string; size: number };
		if (!tournamentName) {
			return reply.code(400).send({
				status: 'error',
				code: 'name',
				message: `Tournament name is required`
			});
		}
		if (!isValidTournamentSize(size)) {
			return reply.code(400).send({
				status: 'error',
				code: 'size',
				message: `Tournament size must be 4 or 8 players`
			});
		}
		try {
			const tournament: Tournament = createTournament(tournamentName, size as ValidTournamentSize);
			return reply.code(201).send({ status: 'ok', data: tournament });
		} catch (error: any) {
			req.log.error({ error }, 'Failed to create tournament'); // TODO DELETE
			return reply.code(500).send({ status: 'error', message: 'internal error' });
		}
	}
})

const updateMyAliasApiOpts = (): RouteOptions => ({
	method: 'PUT',
	url: '/public/users/:id/alias',
	preHandler: [apiKeyAuth('admin')],
	config: rateLimitWrite.config,
	schema: {
		tags: ['Public API'],
		params: {
			type: 'object',
			required: ['id'],
			properties: { id: { type: 'integer' } },
			additionalProperties: false,
		},
		body: {
			type: 'object',
			required: ['alias'],
			properties: {
				alias: { type: 'string' },
			},
			additionalProperties: false,
		},
		response: {
			200: { $ref: 'PublicApiUserResponse#' },
			404: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { alias } = req.body as { alias: string };
		const userIdParam = (req.params as any).id;
		const userId = Number(userIdParam);
		if (!Number.isInteger(userId)) {
			return reply.code(404).send({ status: 'error', message: 'No such user'});
		}
		const user: User | null = getUserByID(userId)
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'No such user'});
		}
		const normalized = alias.trim() === '' ? null : alias.trim();
		try {
			updateUserAlias(userId, normalized);
			const updated: User | null = getUserByID(userId)
			return reply.send({
				status: 'ok',
				data: updated ? {
					user_id: updated.user_id,
					username: updated.username,
					alias: updated.alias ?? null,
					email: updated.email,
					created_at: updated.created_at,
				} : null
			})
		} catch (err) {
			req.log.error({ err }, 'Failed to update alias'); // TODO DELETE
			return reply.code(500).send({ status: 'error', message: 'Failed to update alias' });
		}
	},
})

const deleteMyAvatarApiOpts = (): RouteOptions => ({
	method: 'DELETE',
	url: '/public/users/:id/avatar',
	preHandler: [apiKeyAuth('admin')],
	config: rateLimitWrite.config,
	schema: {
		tags: ['Public API'],
		params: {
			type: 'object',
			required: ['id'],
			properties: { id: { type: 'integer' } },
			additionalProperties: false,
		},
		response: {
			200: {
				type: 'object',
				required: ['status'],
				properties: { status: { type: 'string' } },
				additionalProperties: false,
			},
			404: { $ref: 'ErrorResponse#' },
			500: { $ref: 'ErrorResponse#' },
		},
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const userIdParam = (req.params as any).id;
		const userId = Number(userIdParam);
		if (!Number.isInteger(userId)) {
			return reply.code(404).send({ status: 'error', message: 'No such user'});
		}
		const user: User | null = getUserByID(userId);
		if (!user) {
			return reply.code(404).send({ status: 'error', message: 'No such user'});
		}

		try {
			const avatarDir = path.join(__dirname, '../../../sqlite/avatars');
			const fp = path.join(avatarDir, `${userId}.webp`);
			try {
				await fs.unlink(fp);
			} catch {
				// ignore if not exists
			}

			return reply.send({ status: 'ok' });
		} catch (error) {
			req.log.error({ err: error }, 'Failed to delete avatar'); // TODO Delete
			return reply.code(500).send({ status: 'error', message: 'Failed to delete avatar' });
		}
	},
});

export const publicApiRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	// GET /api/public/users
	app.route(getAllUsersApiOpts());

	// GET /api/public/tournaments
	app.route(getAllTournamentsApiOpts());

	// GET /api/public/tournaments/:id/matches
	app.route(getTournamentMatchesApiOpts());

	// POST /api/public/tournaments/register (admin-only)
	app.route(tournamentRegisterApiOpts());

	// PUT /api/public/users/:id/alias (admin-only)
	app.route(updateMyAliasApiOpts());

	// DELETE /api/public/users/:id/avatar (admin-only)
	app.route(deleteMyAvatarApiOpts());

	done();
};
