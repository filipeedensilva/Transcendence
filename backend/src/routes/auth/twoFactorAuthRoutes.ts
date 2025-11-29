import { FastifyInstance, FastifyReply, FastifyRequest, FastifyPluginCallback, RouteOptions } from 'fastify';
import { getDb } from '../../db/db';

interface TwoFAVerifyBody {
	token?: string;
	tempToken?: string;
}

interface JwtPayload {
  user_id: number;
  needs2FA?: boolean;
  username?: string;
  alias?: string | null;
  email?: string;
  loginType?: string;
  twoFAEnabled?: boolean;
}

export const verify2FAOpts = (app: FastifyInstance): RouteOptions => ({
	method: "POST",
	url: "/auth/2fa/verify",
	schema: {
		body: {
			type: "object",
			properties: {
				token: { type: "string" },
				tempToken: { type: "string" },
			},
			required: ["token"],
		},
		response: {
			200: { $ref: "AuthTokenResponse#" },
			400: { $ref: "ValidationErrorResponse#" },
			401: { $ref: "ErrorResponse#" },
			500: { $ref: "ErrorResponse#" },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const body = req.body as TwoFAVerifyBody;
		const token = body.token?.trim();
		const tempToken = body.tempToken?.trim();

		if (!token) {
		return reply.code(400).send({ status: "error", message: "Missing OTP code" });
		}

		let userId: number | null = null;
		let mode: "login" | "setup" = "setup";

		try {
			if (tempToken) {
				// Login mode using temporary token
				const decoded = app.jwt.verify<JwtPayload>(tempToken);
				if (!decoded.needs2FA || !decoded.user_id) {
					return reply.code(400).send({ status: "error", message: "Invalid or expired temp login token" });
				}
				userId = decoded.user_id;
				mode = "login";
			} else {
				// Setup mode using JWT cookie
				const jwtCookie = (req.cookies as Record<string, string> | undefined)?.jwt;
				if (!jwtCookie) {
					return reply.code(401).send({ status: "error", message: "Not authenticated" });
				}
				const decoded = app.jwt.verify<JwtPayload>(jwtCookie);
				if (!decoded.user_id) {
					return reply.code(401).send({ status: "error", message: "Invalid or expired login token" });
				}
				userId = decoded.user_id;
				mode = "setup";
			}
		} catch (err) {
			return reply.code(tempToken ? 400 : 401).send({
				status: "error",
				message: tempToken ? "Invalid or expired temp login token" : "Invalid or expired login token",
			});
		}

		// Fetch user and 2FA secret
		const row = getDb()
		.prepare("SELECT username, email, alias, loginType, twoFASecret, twoFAEnabled FROM users WHERE user_id = ?")
		.get(userId) as { username: string, alias: string | null, email: string, loginType: string, twoFASecret: string, twoFAEnabled: boolean } | undefined;

		if (!row || !row.twoFASecret) {
			return reply.code(400).send({ status: "error", message: "2FA not set up" });
		}

		// Verify TOTP
		const valid = app.speakeasy.totp.verify({
			secret: row.twoFASecret,
			encoding: 'base32',
			token,
			window: 1
		});

		if (!valid) {
			return reply.code(400).send({ status: 'error', code: 'INVALID_OTP', message: 'Invalid or expired authentication code' });
		}

		// Enable 2FA if in setup mode
		if (mode === "setup" && !row.twoFAEnabled) {
			getDb().prepare("UPDATE users SET twoFAEnabled = 1 WHERE user_id = ?").run(userId);
		}

		// Issue JWT
		const jwtToken = app.jwt.sign(
			{
				user_id: userId,
				username: row.username,
				alias: row.alias,
				email: row.email,
				loginType: row.loginType,
				twoFAEnabled: true,
			},
			{ expiresIn: "1d" }
		);

		// Set cookie (secure only in production)
		return reply
			.setCookie("jwt", jwtToken, {
				path: "/",
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
				maxAge: 24 * 60 * 60, // 1 day in seconds
			})
			.send({ status: "ok", jwt: jwtToken, mode });
	},
});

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

			console.log("Stored secret:", secret.base32);
			getDb()
				.prepare('UPDATE users SET twoFASecret = ? WHERE user_id = ?')
				.run(secret.base32, user_id);

			console.log("Stored secret:", secret.base32);
			const otpauth = secret.otpauth_url!;
			const qrcode = await app.QRCode.toDataURL(otpauth);
			return reply.status(200).send({ qrcode, secret: secret });
		}
	});

	app.route(verify2FAOpts(app));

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
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const user_id = (req.user as any).user_id;

			getDb()
				.prepare("UPDATE users SET twoFAEnabled = 0, twoFASecret = NULL WHERE user_id = ?")
				.run(user_id);

			const row = getDb()
				.prepare("SELECT username, alias, email, loginType FROM users WHERE user_id = ?")
				.get(user_id) as { username: string, alias: string | null, email: string, loginType: string } | undefined;


			if (!row)
				return reply.code(500).send({ status: 'error', message: 'Internal error' });

			const jwtToken = app.jwt.sign(
				{
					user_id: user_id,
					username: row.username,
					alias: row.alias,
					email: row.email,
					loginType: row.loginType,
					twoFAEnabled: false
				},
				{ expiresIn: '1d' }
			);

			return reply
				.setCookie("jwt", jwtToken, {
					path: "/",
					httpOnly: true,
					secure: true,
					sameSite: "none",
					maxAge: 60 * 60,
				})
				.send({ status: 'ok', message: '2FA disabled', jwt: jwtToken });
		},
	});
	done();
};
