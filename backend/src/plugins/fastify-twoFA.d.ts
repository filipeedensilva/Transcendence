import 'fastify';
import type { FastifyRequest, FastifyReply } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    speakeasy: typeof speakeasy
    QRCode: typeof QRCode
    require2FA: (req: FastifyRequest, reply: FastifyReply) => Promise<void>
  }
}

export {};
