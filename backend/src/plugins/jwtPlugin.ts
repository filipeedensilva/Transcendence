import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export default fp(async function jwtAuthPlugin(app: FastifyInstance) {
	const secret = process.env.JWT_SECRET;
	if (!secret) {
		throw new Error("JWT_SECRET is required");
	}
	app.register(jwt, {
		secret,
		cookie: {
			cookieName: 'jwt',
			signed: false,
		},
	});

	app.decorate("jwtAuth", async (request: FastifyRequest, reply: FastifyReply) => {
		try {
			const payload = await request.jwtVerify();
			console.log(payload);
			request.user.user_id = payload.user_id;
		} catch {
			reply.status(401).send({ message: "Unauthorized" });
		}
	});
});
