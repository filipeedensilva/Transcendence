import fp from 'fastify-plugin';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import type { FastifyInstance } from 'fastify';

export default fp(async function twoFactorAuth(app: FastifyInstance) {

	app.decorate('speakeasy', speakeasy);
	app.decorate('QRCode', QRCode);

});
