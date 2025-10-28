import Fastify from 'fastify';
import db from './db/db';
import { indexRoutes } from './routes/index';
import { tournamentRoutes } from './routes/tournament';
import { testDatabase } from './db/utils';

// // For production, no logging
// const app = Fastify()

// For development stage logging info
const app = Fastify({ logger: true });

const PORT = Number(process.env.BACKEND_PORT) || 3000;

app.register(indexRoutes)
app.register(tournamentRoutes)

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

// // Test Database with setters and getters
// testDatabase();

start();

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
