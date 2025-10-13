// App entrypoint.
// - Creates Fastify instance with logging
// - Registers helmet (security), permissive CORS (fine behind Nginx)
// - Attaches tiny DB helpers onto fastify
// - Runs migrations
// - Registers routes
// - Starts server

import Fastify from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";

import { run, get, all } from "./db.js";
import { bootstrapMigrations } from "./bootstrap.js";
import healthRoutes from "./routes/health.js";
import usersRoutes from "./routes/users.js";

const port = Number(process.env.BACKEND_PORT) || 3000;
const logLevel = (process.env.LOG_LEVEL as any) || "info";

const app = Fastify({
  logger: { level: logLevel },
});

// expose db helpers on instance (typed via module augmentation)
app.decorate("db", { run, get, all });

// security headers
await app.register(helmet);

// CORS (safe if you’re proxying via Nginx on same origin; tighten if needed)
await app.register(cors, { origin: true });

// run pending SQL files once
await bootstrapMigrations(app);

// routes
await app.register(healthRoutes);
await app.register(usersRoutes);

// start
try {
  await app.listen({ port, host: "0.0.0.0" });
  app.log.info(`API listening on :${port}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
