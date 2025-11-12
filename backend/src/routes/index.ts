import { FastifyInstance, FastifyRequest, FastifyReply, RouteOptions } from 'fastify';

// This routes are for testing only
// TODO apply correct routes

// Options for get tournament info
const getIndexOpts: RouteOptions = {
	method: 'GET',
	url: '/',
	schema: {
		response: {
			200: { $ref: 'TestInfoResponse#' },
		},
	},
	handler: function (_req: FastifyRequest, reply: FastifyReply) {
		return reply.send({ status: 'ok', message: 'Backend is running' });
	},
}

export function indexRoutes (app: FastifyInstance, _options: any, done: () => void) {
	app.route(getIndexOpts);

	done();
}
