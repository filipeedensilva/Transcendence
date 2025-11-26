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
			const username = (req.user as any).username;
			const secret = app.speakeasy.generateSecret({ 
				length: 20,
				name: `Transcendence - ${username}`,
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
		schema: {
			response: {
				200: { $ref: 'AuthTokenResponse#' },
				400: { $ref: 'ValidationErrorResponse#' },
				// 404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const { token, tempToken } = req.body as { token: string, tempToken: string };
			if (!token) {
				return reply.code(400).send({ status: 'error', message: "Missing OTP code" });
			}
			let user_id: number | null = null;
			let mode: "login" | "setup" = "setup";
			console.log(token);
			if (tempToken) {
					const decoded = app.jwt.verify(tempToken) as any;
					if (!decoded.needs2FA || !decoded.user_id) {
						return reply.code(400).send({ status: "error", message: "Invalid or expired temp login token" });
					}
					user_id = decoded.user_id;
					mode = "login";
			}
			else {
				const jwtCookie = (req as any).cookies?.jwt;
				if (!jwtCookie) {
					return reply.code(401).send({ status: 'error', message: "Not authenticated" });
				}
				const decoded = app.jwt.verify(jwtCookie);
				if (!decoded.user_id) {
					return reply.code(401).send({ status: "error", message: "Invalid or expired temp login token" });
				}

				user_id = decoded.user_id;
				mode = "setup";
			}
			const row = getDb()
				.prepare('SELECT username, email, loginType, twoFASecret FROM users WHERE user_id = ?')
				.get(user_id) as { username: string, email: string, loginType: string, twoFASecret: string } | undefined;
			if (!row || !row.twoFASecret) {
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
				return reply.code(400).send({ status: 'error', code: 'INVALID_OTP', message: 'Invalid or expired authentication code' });
			}
			if (mode === "setup") {
				getDb()
					.prepare('UPDATE users SET twoFAEnabled = 1 WHERE user_id = ?')
					.run(user_id);
			}
			const jwtToken = app.jwt.sign(
				{ user_id: user_id, username: row.username, email: row.email, loginType: row.loginType, twoFAEnabled: true },
				{ expiresIn: '1d' }
			);
			return reply
				.setCookie("jwt", jwtToken, {
					path: '/',
					httpOnly: true,
					secure: true,
					sameSite: 'none',
					maxAge: 60 * 60
				})
				.send({ status: 'ok', jwt: jwtToken, mode });
		}
	});

	app.route({
		method: 'POST',
		url: '/auth/2fa/disable',
		preHandler: app.jwtAuth,
		schema: {
			response: {
				200: {
					type: "object",
					properties: {
						status: { type: "string" },
						message: { type: "string" }
					}
				},
				400: { $ref: 'ValidationErrorResponse#' },
				// 404: { $ref: 'NoUserResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const user_id = (req.user as any).user_id;

			getDb()
				.prepare("UPDATE users SET twoFAEnabled = 0, twoFASecret = NULL WHERE user_id = ?")
				.run(user_id);

			const row = getDb()
				.prepare("SELECT username, email, loginType FROM users WHERE user_id = ?")
				.get(user_id) as { username: string, email: string, loginType: string } | undefined;


			if (!row)
				return reply.code(500).send({ status: 'error', message: 'Internal error' });

			const jwt = app.jwt.sign(
				{ user_id: user_id, username: row.username, email: row.email, loginType: row.loginType, twoFAEnabled: false},
				{ expiresIn: '1h' }
			);

			return reply
				.setCookie("jwt", jwt, {
					path: "/",
					httpOnly: true,
					secure: true,
					sameSite: "none",
					maxAge: 60 * 60,
				})
				.send({ status: 'ok', message: '2FA disabled', jwt: jwt });
		},
	});
	done();
};
