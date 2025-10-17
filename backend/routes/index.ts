import { FastifyInstance } from 'fastify';
import { testInfo } from './constants';

// This routes are for testing only
// TODO apply correct routes

// Options for get tournament info
const getIndexOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: testInfo,
		},
	},
	handler: function (req, reply) {
		reply.send({ status: 'ok', message: 'Backend is running' });
	},
}

export function indexRoutes (app: FastifyInstance, options: any, done: () => void) {
	app.get('/', getIndexOpts);

	done();
}
