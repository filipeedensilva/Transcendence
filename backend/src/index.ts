import Fastify from 'fastify';
import db from './db/db';
import { indexRoutes } from '../routes/index';
import { tournamentRoutes } from '../routes/tournament';

// // For production, no logging
// const app = Fastify()

// For development stage logging info
const app = Fastify({ logger: true });

const PORT = Number(process.env.BACKEND_PORT) || 3000;

app.register(indexRoutes)
app.register(tournamentRoutes)

console.log("db: ", db);
db.close();
console.log("db: ", db);

const start = async () => {
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' });
    app.log.info(`Server listening on port ${PORT}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

start();
