import { FastifyInstance, FastifyRequest, FastifyReply, RouteOptions, FastifyPluginCallback } from 'fastify';
import { createTournament, getAllTournaments, getTournamentByID, getTournamentByName } from '../../db/utils';
import { Tournament } from '../../domain/interfaces';

// Options for get all tournaments info
const getAllTournamentsOpts: RouteOptions = {
	method: 'GET',
	url: '/tournaments',
	schema: {
		response: {
			200: { $ref: 'AllTournamentsResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: (_req: FastifyRequest, reply: FastifyReply) => {
		return reply.send({ status: 'ok', data: getAllTournaments() });
	}
}

// Options for get single tournament info
const getTournamentByIDOpts: RouteOptions = {
	method: 'GET',
	url: '/tournaments/id/:id',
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
}

// Options for get tournament by name
const getTournamentByNameOpts: RouteOptions = {
	method: 'GET',
	url: '/tournaments/name/:name',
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
}

const tournamentRegisterOpts: RouteOptions = {
	method: 'POST',
	url: '/tournaments/register',
	schema: {
		body: {
			type: 'object',
			required: ['tournamentName'],
			properties: {
				tournamentName: { type: 'string' },
			}
		},
		response: {
			201: { $ref: 'TournamentResponse#' },
			400: { $ref: 'ValidationErrorResponse#'},
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const { tournamentName } = req.body as { tournamentName: string };
		if (!tournamentName) {
			return reply.code(400).send({
				status: 'error',
				code: 'name',
				message: `Tournament name is required`
			});
		}
		try {
			const tournament: Tournament = createTournament(tournamentName);
			return reply.code(201).send({ status: 'ok', data: tournament });
		} catch (error: any) {
			return reply.code(500).send({ status: 'error', message: 'internal error' });
		}
	}
}

// Just for testing
export const tournamentRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {

	// Get tournament main page
	app.route(getAllTournamentsOpts);

	// Get tournament player info
	app.route<{ Params: { id: string } }>(getTournamentByIDOpts);

	// Get tournament by name
	app.route<{ Params: { name: string } }>(getTournamentByNameOpts);

	app.route<{ Params: { tournamentName: string } }>(tournamentRegisterOpts);

	done();
}
