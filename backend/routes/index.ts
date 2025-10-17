import { FastifyInstance } from 'fastify';

export function indexRoutes (app: FastifyInstance, options: any, done: () => void) {

	app.get('/', (req, reply) => {
		reply.send({ status: 'ok', message: 'Backend is running' });
	});

	done();
}
