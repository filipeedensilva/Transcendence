import { FastifyInstance, RouteShorthandOptions, FastifyRequest, FastifyReply } from 'fastify';
import { Tournament } from '../../domain/interfaces';
import { getAllTournaments, getTournamentByID, getTournamentByName } from '../../db/utils';

// Options for get all tournaments info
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

// Options for get single tournament info
const getTournamentByIDOpts: RouteShorthandOptions = {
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
	app.get<{ Params: { id: string } }>('/tournaments/id/:id', getTournamentByIDOpts);

	// Get tournament by name
	app.get<{ Params: { name: string } }>('/tournaments/name/:name', getTournamentByNameOpts);

	done();
}
