import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { OAuth2Client } from 'google-auth-library';
import { getUserByEmail } from '../../db/utils';
import { NewGoogleUserInfo, User } from '../../domain/interfaces';

const client = new OAuth2Client(
	process.env.GOOGLE_CLIENT_ID,
	process.env.GOOGLE_CLIENT_SECRET,
	process.env.GOOGLE_REDIRECT_URI
)

export function googleAuthRoutes(app: FastifyInstance) {
	app.get('/google', async (_req: FastifyRequest, reply: FastifyReply) => {
		const url = client.generateAuthUrl({
			access_type: 'offline',
			scope: ['profile', 'email']
		})
		reply.redirect(url);
	});

	app.route({
		method: 'GET',
		url: '/google/callback',
		schema: {
			response: {
				200: { $ref: 'GoogleUserResponse#' },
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
				const ticket = await client.verifyIdToken({
					idToken: tokens.id_token!,
					audience: process.env.GOOGLE_CLIENT_ID,
				});
				const payload = ticket.getPayload();
				if (!payload || !payload?.email || !payload?.name || !payload?.sub) {
					return reply.code(500).send({ status: 'error', message: 'Invalid Payload' });
				}
				let user: User | null = getUserByEmail(payload.email);
				if (!user) {
					const userInfo: NewGoogleUserInfo = {
						id: payload.sub,
						name: payload.name,
						email: payload.email,
					}
					return reply.code(404).send({ status: 'error', data: userInfo })
				}
				// TODO: Figure out what to do with token in backend
				const jwtToken = app.jwt.sign(
					{ user_id: user.user_id, username: user.username, email: user.email, loginType: 'Google' },
					{ expiresIn: '1h' }
				);
				return reply.setCookie('jwt', jwtToken, {
					path: '/',
					httpOnly: true,
					secure: true,
					sameSite: 'strict',
					maxAge: 60 * 60,
				}).redirect('https://localhost:443/dashboard');
			} catch (error) {
				app.log.error(error);
				return reply.status(500).send({ status: "error", message: "OAuth callback failed" });
			}
		}
	});
	app.post('/logout', (request, reply) => {
		reply.clearCookie('jwt', {
			path: '/',
			httpOnly: true,
			secure: true,
			sameSite: 'strict',
		}).send({ status: 'ok', message: 'Logged out' });
	});
}
