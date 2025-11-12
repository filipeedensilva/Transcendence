import db from './db/db';
import { testDatabase } from './db/utils';
import { buildApp } from './app';

// Build fastify app (with logger in development)
const app = buildApp({ logger: true });

const PORT = Number(process.env.BACKEND_PORT) || 3000;

// Start Server
const start = async () => {
	try {
		await app.listen({ port: PORT, host: '0.0.0.0' });
		app.log.info(`Server listening on port ${PORT}`);
	} catch (error) {
		app.log.error(error);
		process.exit(1);
	}
}

const gracefulShutdown = () => {
	console.log("Shutting down, closing DB...");
	db.close();
	process.exit(0);
}

// Test Database with setters and getters
testDatabase();

start();

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

export default app;
