import { FastifyInstance, RouteShorthandOptions, FastifyRequest, FastifyReply } from 'fastify';
import { Tournament } from '../tournament/interfaces';
import { getAllTournaments, getTournamentByID, getTournamentByName } from '../db/utils';

// This routes are for testing only
// TODO apply correct routes

// Options for get tournament info
const getAllTournamentsOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'AllTournamentsResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: function (_req: FastifyRequest, reply: FastifyReply) {
		const tournaments: Tournament[] = getAllTournaments();
		reply.send({ status: 'ok', data: tournaments });
	},
}

// Options for get player info
const getTournamentOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'TournamentResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { id } = req.params as { id: string };
		const tournament = getTournamentByID(Number(id));
		if (!tournament) {
			reply.code(404).send({ status: 'error', message: 'Tournament not found' });
			return;
		}
		reply.send({ status: 'ok', data: tournament });
	}
}

// Options for get tournament by name
const getTournamentByNameOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'TournamentResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { name } = req.params as { name: string };
		const tournament = getTournamentByName(name);
		if (!tournament) {
			// console.log("no tournament");
			reply.code(404).send({ status: 'error', message: 'Tournament not found' });
			return;
		}
		reply.send({ status: 'ok', data: tournament });
	}
}

// Just for testing
export function tournamentRoutes (app: FastifyInstance, _options: any, done: () => void) {

	// Get tournament main page
	app.get('/tournaments', getAllTournamentsOpts);

	// Get tournament player info
	app.get<{ Params: { id: string } }>('/tournaments/:id', getTournamentOpts);

	// Get tournament by name
	app.get<{ Params: { name: string } }>('/tournaments/name/:name', getTournamentByNameOpts);

	done();
}
