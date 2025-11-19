import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { getUserByEmail } from '../../db/utils';
import { New42UserInfo, User } from '../../domain/interfaces';

export function fortyTwoAuthRoutes(app: FastifyInstance) {
	app.route({
		method: 'GET',
		url: '/42/callback',
		schema: {
			response: {
				200: { $ref: '42UserResponse#' },
				400: { $ref: 'ErrorResponse#' },
				404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			try {
				const { code } = req.query as { code: string};
				if (!code) {
					return reply.status(400).send({ status: 'error', message: "Missing code" });
				}
				const token = await app.oauth2FortyTwo!.getAccessTokenFromAuthorizationCodeFlow(req);
				const accessToken = token.token.access_token;
				if (!accessToken) {
					return reply.status(400).send({ status: 'error', message: "Missing access token" });
				}
				const payload = await fetch('https://api.intra.42.fr/v2/me', {
					headers: {
						Authorization: `Bearer ${accessToken}`
					}
				}).then(r => r.json());
				if (!payload || !payload.id) {
					return reply.status(500).send({ status: 'error', message: 'Failed to fetch user from 42 API' });
				}
				console.log(payload);

				let user: User | null = getUserByEmail(payload.email);
				if (!user) {
					const userInfo: New42UserInfo = {
						id: String(payload.id),
						name: payload.login,
						email: payload.email,
					}
					return reply.code(404).send({ status: 'error', data: userInfo});
				}

				const jwtToken = app.jwt.sign(
					{ id: user.user_id, name: user.username, email: user.email, loginType: '42' },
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
				req.server.log.error(error);
				return reply.status(500).send({ status: 'error', message: error});
			}
		}
	});
}
