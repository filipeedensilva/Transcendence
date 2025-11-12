import { FastifyInstance, FastifyReply, FastifyRequest, RouteOptions } from 'fastify';
import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';
import { getUserByEmail } from '../../db/utils';
import { NewGoogleUserInfo, User } from '../../domain/interfaces';

dotenv.config();

const client = new OAuth2Client(
	process.env.GOOGLE_CLIENT_ID,
	process.env.GOOGLE_CLIENT_SECRET,
	process.env.GOOGLE_REDIRECT_URI
)

const googleAuthOpts: RouteOptions = {
	method: 'GET',
	url: '/google/callback',
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			400: { $ref: 'ErrorResponse#' },
			404: { $ref: 'NoUserResponse#' },
			500: { $ref: 'ErrorResponse#' }
		}
	},
	handler: async (req: FastifyRequest, reply: FastifyReply) => {
		const { code } = req.query as { code: string};
		if (!code) {
			return reply.status(400).send({ status: 'error', message: "Missing code" });
		}
		try {
			const { tokens } = await client.getToken(code);
			if (!tokens.id_token) {
				return reply.status(400).send({ status: 'error', message: "Missing ID token" });
			}
			if (!process.env.GOOGLE_CLIENT_ID) {
				return reply.code(500).send({ status: 'error', message: 'Missing GOOGLE_CLIENT_ID enviroment variable!' });
			}
			const ticket = client.verifyIdToken({
				idToken: tokens.id_token!,
				audience: process.env.GOOGLE_CLIENT_ID,
			});
			const payload = (await ticket).getPayload();
			if (!payload || !payload?.email || !payload?.name) {
				return reply.code(500).send({ status: 'error', message: 'Invalid Payload' });
			}
			let user_test: User | null = getUserByEmail(payload.email);
			if (user_test) {
				// TODO: Figure out what to do with token in backend

				// const token = app.jwt.sign(
				// 	{ id: userInfo.id, name: userInfo.name, email: userInfo.email },
				// 	{ expiresIn: '1h' }
				// );
				return reply.code(200).send({ status: 'ok', data: user_test });
			}
			const userInfo: NewGoogleUserInfo = {
				id: payload.sub,
				name: payload.name,
				email: payload.email,
			}
			reply.code(404).send({ status: 'error', data: userInfo })
		} catch (error) {
			console.log(error);
		}
	}
}

export function googleAuthRoutes(app: FastifyInstance) {
	app.route(googleAuthOpts);
	app.get('/google', async (_req: FastifyRequest, reply: FastifyReply) => {
		const url = client.generateAuthUrl({
			access_type: 'offline',
			scope: ['profile', 'email']
		})

		reply.redirect(url);
	})
}

