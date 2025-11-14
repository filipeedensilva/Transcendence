import { FastifyInstance, FastifyRequest, FastifyReply, RouteOptions, FastifyPluginCallback } from 'fastify';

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

export const indexRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	app.route(getIndexOpts);
	done();
}
