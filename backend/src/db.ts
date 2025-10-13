// Tiny SQLite wrapper around better-sqlite3.
// - Opens the DB file once
// - Applies safe PRAGMAs
// - Exposes helpers: run/get/all/transaction

import Database from "better-sqlite3";

const dbPath = process.env.SQLITE_PATH || "/app/data/sqlite/app.db";

// Open database (shared handle)
export const db = new Database(dbPath);

// Pragmas: sane defaults for a server setup
db.pragma("journal_mode = WAL");   // better concurrency
db.pragma("synchronous = NORMAL"); // durability/speed balance
db.pragma("foreign_keys = ON");    // enforce FKs

// Helpers
export const run = (sql: string, params: Record<string, unknown> | unknown[] = {}) =>
  db.prepare(sql).run(params);

export const get = <T = unknown>(sql: string, params: Record<string, unknown> | unknown[] = {}) =>
  db.prepare(sql).get(params) as T | undefined;

export const all = <T = unknown>(sql: string, params: Record<string, unknown> | unknown[] = {}) =>
  db.prepare(sql).all(params) as T[];

// Transaction wrapper
export const transaction = <T>(fn: () => T) => db.transaction(fn);
