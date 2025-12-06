import fp from 'fastify-plugin';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { getDb } from '../db/db';
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export default fp(async function twoFactorAuth(app: FastifyInstance) {

	app.decorate('speakeasy', speakeasy);
	app.decorate('QRCode', QRCode);

});
