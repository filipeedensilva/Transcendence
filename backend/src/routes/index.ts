import { FastifyInstance, RouteShorthandOptions, FastifyRequest, FastifyReply } from 'fastify';

// This routes are for testing only
// TODO apply correct routes

// Options for get tournament info
const getIndexOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'TestInfoResponse#' },
		},
	},
	handler: function (_req: FastifyRequest, reply: FastifyReply) {
		reply.send({ status: 'ok', message: 'Backend is running' });
	},
}

export function indexRoutes (app: FastifyInstance, _options: any, done: () => void) {
	app.get('/', getIndexOpts);

	done();
}
