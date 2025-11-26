import { FastifyInstance, FastifyRequest, FastifyReply, RouteOptions, FastifyPluginCallback } from 'fastify';
import { getAllMatches, getMatchByID, updateMatchResult } from '../../db/utilsMatches';
import { Match } from '../../domain/interfaces';

const getAllMatchesOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/matches',
	preHandler: [app.jwtAuth],
	schema: { response: { 200: { $ref: 'AllMatchesResponse#' } } },
	handler: (_req, reply) => reply.send({ status: 'ok', data: getAllMatches() })
});

const getMatchByIdOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/matches/:id',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: { $ref: 'MatchResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { id } = req.params as { id: string };
		const match: Match | null = getMatchByID(Number(id));
		if (!match) {
			return reply.code(404).send({ status: 'error', message: 'Match not found' });
		}
		return reply.send({ status: 'ok', data: match });
	}
});

// POST /matches/:id/result - Submit result for a match
const postMatchResultOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/matches/:id/result',
	preHandler: [app.jwtAuth],
	schema: {
		body: {
			type: 'object',
			required: ['winnerId', 'scoreP1', 'scoreP2'],
			properties: {
				winnerId: { type: 'integer' },
				scoreP1: { type: 'integer' },
				scoreP2: { type: 'integer' }
			}
		},
		response: {
			200: { $ref: 'MatchResponse#' },
			404: { $ref: 'ErrorResponse#' },
			400: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { id } = req.params as { id: string };
		const { winnerId, scoreP1, scoreP2 } = req.body as { winnerId: number, scoreP1: number, scoreP2: number };
		try {
			updateMatchResult(Number(id), winnerId, scoreP1, scoreP2);
			const match = getMatchByID(Number(id));
			return reply.send({ status: 'ok', data: match });
		} catch (error: any) {
			if (error.message.includes('not found')) {
				return reply.code(404).send({ status: 'error', message: error.message });
			}
			return reply.code(400).send({ status: 'error', message: error.message });
		}
	}
});

export const matchesRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	app.route(getAllMatchesOpts(app));
	app.route(getMatchByIdOpts(app));
	app.route(postMatchResultOpts(app));
	done();
}
