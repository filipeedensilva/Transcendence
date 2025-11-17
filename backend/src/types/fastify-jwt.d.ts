// Declares the jwtAuth Fastify decoration for TypeScript.
// A "decoration" is a property/method added at runtime via app.decorate(...),
// this file tells TS that app.jwtAuth exists and what its type is.
import 'fastify';
import type { FastifyRequest, FastifyReply } from 'fastify';

declare module 'fastify' {
	interface FastifyInstance {
		jwtAuth(request: FastifyRequest, reply: FastifyReply): Promise<void>;
	}
}

export {};
