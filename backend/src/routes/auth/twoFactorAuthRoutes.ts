import { FastifyInstance, FastifyReply, FastifyRequest, FastifyPluginCallback } from 'fastify';
import { getDb } from '../../db/db';

export const twoFactorAuthRoutes: FastifyPluginCallback = (app: FastifyInstance, _opts, done) => {
	app.route({
		method: 'POST',
		url: '/auth/2fa/enable',
		preHandler: app.jwtAuth,
		schema: {
			response: {
				200: {
					type: 'object',
					properties: {
						qrcode: { type: 'string' },
						secret: { type: 'object' }
					}
				},
				400: { $ref: 'ValidationErrorResponse#' },
				// 404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const user_id = (req.user as any).user_id.toString();
			const secret = app.speakeasy.generateSecret({ 
				length: 20,
				name: `Transcendence:${user_id}`,
			});
			getDb()
				.prepare('UPDATE users SET twoFASecret = ? WHERE user_id = ?')
				.run(secret.base32, user_id);

			console.log("Stored secret:", secret.base32);
			const otpauth = secret.otpauth_url!;
			const qrcode = await app.QRCode.toDataURL(otpauth);
			return reply.status(200).send({ qrcode, secret: secret });
		}
	});

	app.route({
		method: 'POST',
		url: '/auth/2fa/verify',
		preHandler: app.jwtAuth,
		schema: {
			response: {
				200: { $ref: 'AuthTokenResponse#' },
				400: { $ref: 'ValidationErrorResponse#' },
				// 404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const { token } = req.body as { token: string };
			console.log(token);
			const user_id = (req.user as any).user_id;
			const row = getDb()
				.prepare('SELECT twoFASecret FROM users WHERE user_id = ?')
				.get(user_id) as { twoFASecret: string } | undefined;
			if (!row?.twoFASecret) {
				return reply.code(400).send({ message: '2FA not set up' });
			}
			console.log({
				secretFromDb: row.twoFASecret,
				userProvidedToken: token,
				serverGeneratedToken: app.speakeasy.totp({
					secret: row.twoFASecret,
					encoding: "base32"
				})
			});
			const valid = app.speakeasy.totp.verify({
				secret:  row.twoFASecret,
				encoding: 'base32',
				token,
				window: 1
			});
			if (!valid) {
				return reply.code(400).send({ status: 'error', code: 'INVALID_OTP', message: 'Invalid code' });
			}
			getDb()
				.prepare('UPDATE users SET twoFAEnabled = 1 WHERE user_id = ?')
				.run(user_id);
			const jwtToken = app.jwt.sign(
				{ user_id: user_id, twoFAVerified: true },
				{ expiresIn: '1d' }
			);
			return reply
				.setCookie("jwt", jwtToken, {
					path: '/',
					httpOnly: true,
					secure: false,
					sameSite: 'lax',
					maxAge: 60 * 60
				})
				.send({ status: 'ok', jwt: jwtToken });
		}
	});

	done();
};
