import { FastifyInstance, FastifyReply, FastifyRequest, FastifyPluginCallback } from 'fastify';
import { OAuth2Client } from 'google-auth-library';
import { getUserByEmail } from '../../db/utilsUser';
import { publicOrigin } from './auth42Routes';
import { User } from '../../domain/interfaces';


export const googleAuthRoutes: FastifyPluginCallback = (app: FastifyInstance, _opts, done) => {
	app.get('/google', async (req: FastifyRequest, reply: FastifyReply) => {
		const origin = publicOrigin(req);
		const redirectUri = `${origin}/auth/google/callback`;

		const client = new OAuth2Client(
		process.env.GOOGLE_CLIENT_ID,
		process.env.GOOGLE_CLIENT_SECRET,
		redirectUri
		);
		const url = client.generateAuthUrl({ access_type: 'offline', scope: ['profile', 'email'], redirect_uri: redirectUri });
		reply.redirect(url);
	});

	app.route({
		method: 'GET',
		url: '/google/callback',
		schema: {
			response: {
				200: {
					oneOf: [
						{ $ref: 'AuthTokenResponse#' },
						{
							type: 'object',
							properties: {
								status: { type: 'string' },
								tempToken: { type: 'string' }
							},
							required: ['status', 'tempToken']
						}
					]
				},
				400: { $ref: 'ValidationErrorResponse#' },
				// 404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			// Extract authorization code from provider callback
			const origin = publicOrigin(req);
			const redirectUri = `${origin}/auth/google/callback`;

			const client = new OAuth2Client(
				process.env.GOOGLE_CLIENT_ID,
				process.env.GOOGLE_CLIENT_SECRET,
				redirectUri
			)
			const { code } = req.query as { code: string };
			if (!code) {
				return reply.status(400).send({
					status: 'error',
					code: 'credentials',
					message: 'Missing code'
				});
			}
			try {
				// Exchange code for tokens from Google
				const { tokens } = await client.getToken(code);
				if (!tokens.id_token) {
					return reply.status(500).send({ status: 'error', message: "Missing ID token" });
				}
				if (!process.env.GOOGLE_CLIENT_ID) {
					return reply.code(500).send({
						status: 'error', message:
						'Missing GOOGLE_CLIENT_ID enviroment variable!'
					});
				}
				// Verify and decode the ID token payload
				const ticket = await client.verifyIdToken({
					idToken: tokens.id_token!,
					audience: process.env.GOOGLE_CLIENT_ID,
				});
				const payload = ticket.getPayload();
				if (!payload || !payload?.email || !payload?.name) {
					return reply.code(500).send({ status: 'error', message: 'Failed to fetch user from google API' });
				}
				// console.log(payload);

				// Attempt to find existing user by email
				const user: User | null = getUserByEmail(payload.email);
				if (!user) {
					// Determine frontend origin: prefer explicit env, else use Host header (https assumed behind TLS proxy)
					const resolvedOrigin = process.env.ALLOWED_ORIGIN
						? process.env.ALLOWED_ORIGIN.trim().replace(/\/$/, '')
						: `https://${req.headers.host || 'localhost'}`;

					// Suggest a sanitized username (lowercase, allowed chars, max 20, fallback)
					const rawName = payload.name;
					const suggestedUsername = rawName
						.toLowerCase()
						.replace(/[^a-z0-9._-]/g, '')
						.slice(0, 20) || 'username';

					// Build signup URL with minimal safe context (no tokens)
					const signupUrl = new URL('/signup', resolvedOrigin);
					signupUrl.searchParams.set('provider', 'google');
					signupUrl.searchParams.set('email', payload.email);
					signupUrl.searchParams.set('name', suggestedUsername);

					// 302 redirect to frontend to finish local account creation
					return reply.redirect(signupUrl.toString());
				}
				if (user.loginType != 'google') {
					// Existing account uses different login method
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
					const redirectUrl = `https://localhost:1025/login?from=${user.loginType}&2fa_required=1&token=${tempToken}`;
					return reply.redirect(redirectUrl);
				}
				// Issue session JWT for existing Google user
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
				// Default: redirect to dashboard
				return reply
					.setCookie('jwt', jwtToken, {
						path: '/',
						httpOnly: true,
						secure: true,
						sameSite: 'strict',
						maxAge: 60 * 60,
					})
					.redirect('https://localhost:1025/dashboard');
			} catch (error) {
				// Fallback on unexpected errors during OAuth flow
				app.log.error(error);
				return reply.status(500).send({ status: "error", message: "OAuth callback failed" });
			}
		}
	});
	done();
};
