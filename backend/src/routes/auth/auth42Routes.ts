import { FastifyInstance, FastifyReply, FastifyRequest, FastifyPluginCallback } from 'fastify';
import { getUserByEmail } from '../../db/utilsUser';
import { User } from '../../domain/interfaces';

export function publicOrigin(req: FastifyRequest) {
  const proto = String(req.headers['x-forwarded-proto'] ?? 'http').split(',')[0]!.trim();
  const host  = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? '').split(',')[0]!.trim();
  const withPort = host.includes(':') ? host : `${host}:1025`;
  return `https://${withPort}`;
}

export const fortyTwoAuthRoutes: FastifyPluginCallback = (app: FastifyInstance, _opts, done) => {
	app.route({
		method: 'GET',
		url: '/42/callback',
		schema: {
			response: {
				200: { $ref: 'AuthTokenResponse#' },
				400: { $ref: 'ValidationErrorResponse#' },
				// 404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			try {
				const { code } = req.query as { code: string };
				if (!code) {
					return reply.status(400).send({
						status: 'error',
						code: 'credentials',
						message: 'Missing code'
					});
				}
				const origin = publicOrigin(req);
				if (!app.oauth2FortyTwo) {
					req.server.log.error('oauth2FortyTwo plugin not registered');
					return reply.status(500).send({ status: 'error', message: 'OAuth service unavailable' });
				}
				const token = await app.oauth2FortyTwo.getAccessTokenFromAuthorizationCodeFlow(req);
				const accessToken = token.token.access_token;
				if (!accessToken) {
					return reply.status(500).send({ status: 'error', message: 'Missing access token' });
				}
				const payload = await fetch('https://api.intra.42.fr/v2/me', {
					headers: { Authorization: `Bearer ${accessToken}` }
				}).then(r => r.json());
				if (!payload || !payload?.email || !payload?.login) {
					return reply.status(500).send({ status: 'error', message: 'Failed to fetch user from 42 API' });
				}
				// console.log(payload);

				const user: User | null = getUserByEmail(payload.email);
				if (!user) {
					// Determine frontend origin: prefer explicit env, else use Host header (https assumed behind TLS proxy)
					const resolvedOrigin = process.env.ALLOWED_ORIGIN
						? process.env.ALLOWED_ORIGIN.trim().replace(/\/$/, '')
						: `https://${req.headers.host || 'localhost'}`;

					// Suggest a sanitized username (lowercase, allowed chars, max 20, fallback)
					const rawName = payload.login;
					const suggestedUsername = rawName
						.toLowerCase()
						.replace(/[^a-z0-9._-]/g, '')
						.slice(0, 20) || 'username';

					// Build signup URL with minimal safe context (no tokens)
					const signupUrl = new URL('/signup', resolvedOrigin);
					signupUrl.searchParams.set('provider', '42');
					signupUrl.searchParams.set('email', payload.email);
					signupUrl.searchParams.set('name', suggestedUsername);

					// 302 redirect to frontend to finish local account creation
					return reply.redirect(signupUrl.toString());
				}
				if (user.loginType != '42') {
					return reply.status(400).send({
						status: 'error',
						code: 'loginType',
						message: 'Account registered with different method'
					});
				}
				if (user.twoFAEnabled) {
					const tempToken = app.jwt.sign(
						{ user_id: user.user_id, username: user.username, alias: user.alias, needs2FA: true },
						{ expiresIn: '5m' }
					);
					const redirectUrl = `${origin}/login?from=${user.loginType}&2fa_required=1&token=${tempToken}`;
					return reply.redirect(redirectUrl);
				}
				const jwtToken = app.jwt.sign(
					{
						user_id: user.user_id,
						username: user.username,
						alias: user.alias,
						email: user.email,
						loginType: user.loginType,
						twoFAEnabled: user.twoFAEnabled
					},
					{ expiresIn: '1h' }
				);
				return reply
					.setCookie('jwt', jwtToken, {
						path: '/',
						httpOnly: true,
						secure: true,
						sameSite: 'strict',
						maxAge: 60 * 60,
					})
					.redirect(`${origin}/dashboard`);
			} catch (error) {
				req.server.log.error(error);
				return reply.status(500).send({ status: 'error', message: '42 OAuth callback failed' });
			}
		}
	});

	done();
};
