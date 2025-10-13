import "fastify";

declare module "fastify" {
  interface FastifyInstance {
    db: {
      run: (sql: string, params?: Record<string, unknown> | unknown[]) => import("better-sqlite3").RunResult;
      get: <T = unknown>(sql: string, params?: Record<string, unknown> | unknown[]) => T | undefined;
      all: <T = unknown>(sql: string, params?: Record<string, unknown> | unknown[]) => T[];
    };
  }
}
