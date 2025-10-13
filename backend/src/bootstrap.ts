import fs from "node:fs";
import path from "node:path";
import { db, all, run, transaction } from "./db.js";
import type { FastifyInstance } from "fastify";

const sqlDir = process.env.SQL_DIR || "/app/sql";

export async function bootstrapMigrations(fastify: FastifyInstance): Promise<void> {
  // Ensure the migrations ledger exists
  run(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    )
  `);

  // Collect *.sql files in lexical order: 001_..., 002_..., etc.
  const files = fs.readdirSync(sqlDir).filter(f => f.endsWith(".sql")).sort();

  // Build set of already-applied filenames
  const applied = new Set(all<{ filename: string }>(`SELECT filename FROM _migrations`).map(r => r.filename));

  const toApply = files.filter(f => !applied.has(f));
  if (toApply.length === 0) {
    fastify.log.info("Migrations: up-to-date");
    return;
  }

  fastify.log.info({ applying: toApply }, "Migrations: start");

  // Atomic apply
  const applyAll = transaction(() => {
    for (const file of toApply) {
      const full = path.join(sqlDir, file);
      const sql = fs.readFileSync(full, "utf8");
      db.exec(sql); // supports multiple statements per file
      run(`INSERT INTO _migrations (filename) VALUES (?);`, [file]);
    }
  });

  applyAll();
  fastify.log.info("Migrations: done");
}
