// Declares the jwtAuth Fastify decoration for TypeScript.
// this file tells TS that app.jwtAuth exists and what its type is.
import 'fastify';
import type { FastifyRequest, FastifyReply } from 'fastify';

declare module 'fastify' {
	interface FastifyInstance {
		jwtAuth(request: FastifyRequest, reply: FastifyReply): Promise<void>;
	}
	
	interface FastifyRequest {
		user?: {
			userId: number;
			[key: string]: any;
		};
	}
}

export {};
