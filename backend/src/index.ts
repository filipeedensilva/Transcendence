import Fastify from 'fastify';
import db from './db/db';
import { indexRoutes } from './routes/index';
import { tournamentRoutes } from './routes/tournament';
import { usersRoutes } from './routes/users';
import { testDatabase } from './db/utils';
import { allTournamentsResponse, tournamentSchema, userSchema, tournamentResponse, errorResponse, testInfoResponse, allUsersResponse, userResponse } from './routes/utils';

// // For production, no logging
// const app = Fastify()

// For development stage logging info
const app = Fastify({ logger: true });

const PORT = Number(process.env.BACKEND_PORT) || 3000;

app.addSchema(userSchema);
app.addSchema(tournamentSchema);
app.addSchema(allTournamentsResponse);
app.addSchema(tournamentResponse);
app.addSchema(errorResponse);
app.addSchema(testInfoResponse);
app.addSchema(allUsersResponse);
app.addSchema(userResponse);
app.register(indexRoutes);
app.register(tournamentRoutes);
app.register(usersRoutes)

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
