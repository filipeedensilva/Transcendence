import { closeDb, getDb } from './db/db';
// import { testDatabase } from './db/utils';
import { buildApp } from './app';
import dotenv from 'dotenv';
import { FastifyInstance } from 'fastify';
dotenv.config();

// Build fastify app (with logger in development)
let app: FastifyInstance;

const PORT = Number(process.env.BACKEND_PORT) || 3000;

// Start Server
const start = async (): Promise<void> => {
	try {
		app = buildApp({ logger: false });
		getDb();
		await app.listen({ port: PORT, host: '0.0.0.0' });
		app.log.info(`Server listening on port ${PORT}`);
	} catch (error) {
		app.log.error(error);
		process.exit(1);
	}
}

const gracefulShutdown = async (): Promise<void> => {
	try {
		await app.close();
	} catch (err) { /* log */ }
	closeDb();
	process.exit(0);
}

// Test Database with setters and getters
// testDatabase();

start();

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
