import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { getUserByID } from '../db/utilsUser';
import { User } from '../domain/interfaces';
import { CookieSerializeOptions } from '@fastify/cookie';

const ONE_DAY_AGE: number = 60 * 60 * 24;

export const jwtCookieOpts : CookieSerializeOptions = {
	path: "/",
	httpOnly: true,
	secure: true,
	sameSite: "lax",
	maxAge: ONE_DAY_AGE,
}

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
			request.user = payload;
			const userId = (request as any)?.user?.user_id;
			const user: User | null = getUserByID(userId);
			if (!user) {
				reply.clearCookie('jwt', { path: '/' });
				return reply.status(401).send({ status: "error", message: "Unauthorized" });
			}
		} catch {
			return reply.status(401).send({ status: "error", message: "Unauthorized" });
		}
	});
});
