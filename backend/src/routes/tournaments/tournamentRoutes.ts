import { FastifyInstance, FastifyRequest, FastifyReply, RouteOptions, FastifyPluginCallback } from 'fastify';
import { createTournament, getAllTournaments, getTournamentByID, getTournamentByName, isValidTournamentSize } from '../../db/utilsTournament';
import { getMatchesByTournament, getMatchesByRound } from '../../db/utilsMatches';
import { Tournament } from '../../domain/interfaces';
import { VALID_TOURNAMENT_SIZES, ValidTournamentSize } from '../../domain/constants';


const getAllTournamentsOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/tournaments',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: { $ref: 'AllTournamentsResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (_req: FastifyRequest, reply: FastifyReply) => {
		return reply.send({ status: 'ok', data: getAllTournaments() });
	}
});

const getTournamentByIDOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/tournaments/id/:id',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: { $ref: 'TournamentResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { id } = req.params as { id: string };
		const tournament: Tournament | null = getTournamentByID(Number(id));
		if (!tournament) {
			return reply.code(404).send({ status: 'error', message: 'Tournament not found' });
		}
		return reply.send({ status: 'ok', data: tournament });
	}
});

const getTournamentByNameOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/tournaments/name/:name',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: { $ref: 'TournamentResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { name } = req.params as { name: string };
		const tournament: Tournament | null = getTournamentByName(name);
		if (!tournament) {
			return reply.code(404).send({ status: 'error', message: 'Tournament not found' });
		}
		return reply.send({ status: 'ok', data: tournament });
	}
});

const getTournamentMatchesOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/tournaments/:id/matches',
	preHandler: [app.jwtAuth],
	schema: {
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

const getTournamentMatchesByRoundOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/tournaments/:id/matches/round/:round',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: { $ref: 'AllMatchesResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { id, round } = req.params as { id: string, round: string };
		const matches = getMatchesByRound(Number(id), Number(round));
		if (!matches || matches.length === 0) {
			return reply.code(404).send({ status: 'error', message: 'No matches found' });
		}
		return reply.send({ status: 'ok', data: matches });
	}
});

const tournamentRegisterOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'POST',
	url: '/tournaments/register',
	preHandler: [app.jwtAuth],
	schema: {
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
			return reply.code(500).send({ status: 'error', message: 'internal error' });
		}
	}
})

export const tournamentRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {

	// Get tournament main page
	app.route(getAllTournamentsOpts(app));
	// Get tournament by ID
	app.route(getTournamentByIDOpts(app));
	// Get tournament by name
	app.route(getTournamentByNameOpts(app));

	// Get all matches for a tournament
	app.route(getTournamentMatchesOpts(app));
	// Get matches for a tournament by round
	app.route(getTournamentMatchesByRoundOpts(app));

	// Create tournament
	app.route(tournamentRegisterOpts(app));

	done();
}
