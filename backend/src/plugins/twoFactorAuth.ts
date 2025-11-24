import fp from 'fastify-plugin';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { getDb } from '../db/db';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export default fp(async function twoFactorAuth(app: FastifyInstance) {

	app.decorate('speakeasy', speakeasy);
	app.decorate('QRCode', QRCode);

	app.decorate("require2FA", async (request: FastifyRequest, reply: FastifyReply) => {
		try {
			const payload = request.user as any;
			if (payload.needs2FA || !payload.twoFAVerified) {
				return reply.code(403).send({
					status: "error",
					code: "2FA_REQUIRED",
					message: "Two-factor authentication required",
				});
			}
		}
		catch (err) {
			return reply.status(403).send({ message: '2FA required'});
		}
	});
});
