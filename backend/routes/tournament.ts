import { FastifyInstance, RouteShorthandOptions } from 'fastify';
import { testInfo } from './constants';

// This routes are for testing only
// TODO apply correct routes

// Options for get tournament info
const getTournamentOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: testInfo,
		},
	},
	handler: function (req, reply) {
		reply.send({ status: 'ok', message: 'Waiting on players to play tournament' });
	},
}

// Options for get player info
const getPlayerOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: testInfo,
		},
	},
	handler: function (req, reply) {
		const { id } = req.params;
		reply.send({ status: 'ok', message: `Player number ${id} ready to play` });
	}
}

// Just for testing
export function tournamentRoutes (app: FastifyInstance, options: any, done: () => void) {

	// Get tournament main page
	app.get('/tournament', getTournamentOpts);

	// Get tournament player info
	app.get<{ Params: { id: string } }>('/tournament/:id', getPlayerOpts);

	done();
}
