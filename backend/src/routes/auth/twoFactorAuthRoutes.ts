import { FastifyInstance, FastifyReply, FastifyRequest, FastifyPluginCallback, RouteOptions } from 'fastify';
import { getDb } from '../../db/db';
import { jwtCookieOpts } from '../../plugins/jwtPlugin';

interface TwoFAVerifyBody {
	token?: string;
	tempToken?: string;
	action?: boolean;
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
			200: { oneOf: [ { $ref: "AuthTokenResponse#" }, { $ref: "AuthActionTokenResponse#" } ] },
			400: { $ref: "ValidationErrorResponse#" },
			401: { $ref: "ErrorResponse#" },
			500: { $ref: "ErrorResponse#" },
		},
	},
	handler: (req: FastifyRequest, reply: FastifyReply) => {
		const body = req.body as TwoFAVerifyBody;
		const token = typeof body.token === "string" && body.token.trim().length > 0 ? body.token.trim() : null;
		if (!token) {
			return reply.code(400).send({ status: "error", message: "Missing OTP code" });
		}
		const tempToken = typeof body.tempToken === "string" && body.tempToken.trim().length > 0 ? body.tempToken.trim() : null;
		const isAction = body.action === true;

		let userId: number | null = null;
		let mode: "login" | "action" | "setup" = "setup";

		try {
			if (tempToken) {
				// Login mode using temporary token
				const decoded = app.jwt.verify<JwtPayload>(tempToken);
				if (!decoded.needs2FA || !decoded.user_id) {
					return reply.code(400).send({ status: "error", message: "Invalid or expired temp login token" });
				}
				userId = decoded.user_id;
				mode = "login";
			} else if (isAction) {
				const jwtCookie = (req.cookies as Record<string, string> | undefined)?.jwt;
				if (!jwtCookie) {
					return reply.code(401).send({ status: "error", message: "Not authenticated" });
				}
				const decoded = app.jwt.verify<JwtPayload>(jwtCookie);
				if (!decoded.user_id) {
					return reply.code(401).send({ status: "error", message: "Invalid or expired login token" });
				}
				userId = decoded.user_id;
				mode = "action";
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

		// Database operations in try-catch
		let row;
		try {
			row = getDb()
				.prepare("SELECT username, email, alias, loginType, twoFASecret, twoFAEnabled FROM users WHERE user_id = ?")
				.get(userId) as { username: string, alias: string | null, email: string, loginType: string, twoFASecret: string, twoFAEnabled: boolean } | undefined;
		} catch (err) {
			return reply.code(500).send({ status: "error", message: "Internal server error" });
		}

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

		if (mode === "action") {
			const actionToken = app.jwt.sign(
				{ user_id: userId, allowAction: true },
				{ expiresIn: "5m" }
			);
			return reply.send({ status: "verified", actionToken: actionToken });
		}

		// Enable 2FA if in setup mode
		if (mode === "setup" && !row.twoFAEnabled) {
			try {
				getDb().prepare("UPDATE users SET twoFAEnabled = 1 WHERE user_id = ?").run(userId);
			} catch (err) {
				return reply.code(500).send({ status: "error", message: "Internal server error" });
			}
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
		return reply.setCookie("jwt", jwtToken, jwtCookieOpts).send({ status: "ok", jwt: jwtToken });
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
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const user_id = (req.user as any).user_id.toString();
			const username = (req.user as any).username;
			const secret = app.speakeasy.generateSecret({
				length: 20,
				name: `Transcendence - ${username}`,
			});
			try {
				getDb()
					.prepare('UPDATE users SET twoFASecret = ? WHERE user_id = ?')
					.run(secret.base32, user_id);
			} catch (error) {
				return reply.code(500).send({ status: "error", message: "Internal server error" });
			}
			const otpauth = secret.otpauth_url!;
			const qrcode = await app.QRCode.toDataURL(otpauth);
			return reply.send({ qrcode, secret: secret });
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
				400: { $ref: 'ErrorResponse#' },
				403: { $ref: 'ErrorResponse#' },
				500: { $ref: 'ErrorResponse#' }
			}
		},
		handler: async (req: FastifyRequest, reply: FastifyReply) => {
			const actionToken = req.headers["x-action-token"];
			if (!actionToken)
				return reply.code(403).send({ status: "error", message: "2FA required" });

			if (Array.isArray(actionToken)) {
				return reply.code(400).send({ status: "error", message: "2FA required" });
			}

			try {
				const decoded = app.jwt.verify(actionToken);
				if (typeof decoded !== 'object' || !('allowAction' in decoded) || !decoded.allowAction) {
					return reply.code(403).send({ status: "error", message: "Invalid token" });
				}
			} catch (error) {
				return reply.code(403).send({ status: "error", message: "Invalid or expired action token" });
			}

			const user_id = (req.user as any).user_id;

			try {
				getDb()
					.prepare("UPDATE users SET twoFAEnabled = 0, twoFASecret = NULL WHERE user_id = ?")
					.run(user_id);
			} catch (error) {
				return reply.code(500).send({ status: "error", message: "Internal server error" });
			}

			return reply.send({ status: 'ok', message: '2FA disabled' });
		},
	});

	done();
};
