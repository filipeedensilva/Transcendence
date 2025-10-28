# 🏆 Tournament Database Design (SQLite + Fastify)

This document defines the **SQLite schema**, **setup**, and **query workflow** for the Tournament System.
It uses [`@fastify/sqlite`](https://github.com/fastify/fastify-sqlite) — a lightweight plugin providing fast, file-based persistence.

---

## ⚙️ 1. Overview

- Database: **SQLite**
- Access: via **Fastify + @fastify/sqlite**
- No ORM — we write raw SQL queries and map results manually.
- Data is persisted in a local `.db` file, e.g. `tournaments.db`.

---

## 🧩 2. Tables

### 🧑‍🎮 `players`

Represents each registered user.

| Column | Type | Constraints | Description |
|--------|------|--------------|-------------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | Unique player ID |
| `name` | `TEXT NOT NULL` | | Player’s username |
| `aliases` | `TEXT` | | JSON-encoded array of aliases (`["Alias1","Alias2"]`) |
| `is_local` | `INTEGER DEFAULT 0` | | 1 = true, 0 = false |

---

### 🏆 `tournaments`

Stores tournament-level information.

| Column | Type | Constraints | Description |
|--------|------|--------------|-------------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | Tournament ID |
| `name` | `TEXT NOT NULL` | | Tournament name |
| `status` | `TEXT DEFAULT 'open'` | | 'open' / 'in_progress' / 'completed' |
| `max_players` | `INTEGER NOT NULL` | | Max number of players allowed |
| `rounds` | `INTEGER` | | Total rounds |
| `current_round` | `INTEGER` | | Current round number |

---

### 🤝 `tournament_players`

Junction table linking players to tournaments.

| Column | Type | Constraints | Description |
|--------|------|--------------|-------------|
| `tournament_id` | `INTEGER` | FK → tournaments.id |
| `player_id` | `INTEGER` | FK → players.id |
| **Primary Key** | (`tournament_id`, `player_id`) | Prevents duplicates |

---

### ⚔️ `matches`

Stores all matches in a tournament.

| Column | Type | Constraints | Description |
|--------|------|--------------|-------------|
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | | Match ID |
| `tournament_id` | `INTEGER` | FK → tournaments.id |
| `player1_id` | `INTEGER` | FK → players.id |
| `player2_id` | `INTEGER` | FK → players.id |
| `winner_id` | `INTEGER` | FK → players.id (nullable) |
| `score_p1` | `INTEGER` | | Optional |
| `score_p2` | `INTEGER` | | Optional |
| `round` | `INTEGER` | | Round number |
| `is_bye` | `INTEGER DEFAULT 0` | | 1 = true if one player rests |

---

## 🧱 3. SQLite Schema

Create a file `db/schema.sql`:

```sql
CREATE TABLE IF NOT EXISTS players (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	name TEXT NOT NULL,
	aliases TEXT, -- JSON string
	is_local INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tournaments (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	name TEXT NOT NULL,
	status TEXT DEFAULT 'open',
	max_players INTEGER NOT NULL,
	rounds INTEGER,
	current_round INTEGER
);

CREATE TABLE IF NOT EXISTS tournament_players (
	tournament_id INTEGER,
	player_id INTEGER,
	PRIMARY KEY (tournament_id, player_id)
);

CREATE TABLE IF NOT EXISTS matches (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	tournament_id INTEGER,
	player1_id INTEGER,
	player2_id INTEGER,
	winner_id INTEGER,
	score_p1 INTEGER,
	score_p2 INTEGER,
	round INTEGER,
	is_bye INTEGER DEFAULT 0
);

```
---

## ⚡️ 4. Fastify Integration

### Plugin Registration

```ts
// server.ts
import Fastify from "fastify";
import fastifySQLite from "@fastify/sqlite";

const app = Fastify();

await app.register(fastifySQLite, {
  promiseApi: true,
  dbFile: "./tournaments.db"
});
````

---

### Initialize Schema

```ts
// db/init.ts
import fs from "fs";
import path from "path";

export async function initDB(app) {
  const schema = fs.readFileSync(path.resolve("./db/schema.sql"), "utf-8");
  await app.sqlite.exec(schema);
  console.log("✅ Database schema ensured");
}
```

Then in your main file:

```ts
await initDB(app);
await app.listen({ port: 3000 });
```

---

## 🔄 5. Example Queries

```ts
// Insert player
await app.sqlite.run(
  "INSERT INTO players (name, aliases, is_local) VALUES (?, ?, ?)",
  ["Alice", JSON.stringify(["A1", "Ali"]), 1]
);

// Insert tournament
await app.sqlite.run(
  "INSERT INTO tournaments (name, max_players) VALUES (?, ?)",
  ["Autumn Cup", 8]
);

// Link player to tournament
await app.sqlite.run(
  "INSERT INTO tournament_players (tournament_id, player_id) VALUES (?, ?)",
  [1, 1]
);

// Create a match
await app.sqlite.run(
  "INSERT INTO matches (tournament_id, player1_id, player2_id, round) VALUES (?, ?, ?, ?)",
  [1, 1, 2, 1]
);
```

---

## 📂 6. Folder Structure

```
/tournaments
  ├── tournament.model.ts
  ├── tournament.service.ts
  ├── tournament.db.ts
  ├── constants.ts
/db
  ├── schema.sql
  ├── init.ts
/server.ts
```

---

## 🧠 7. Notes

* SQLite uses **INTEGER 1/0** instead of BOOLEAN.
* JSON arrays (for `aliases`) are stored as `TEXT`.
  Use `JSON.parse()` when reading, and `JSON.stringify()` when writing.
* `CREATE TABLE IF NOT EXISTS` ensures the schema initializes idempotently.
* `@fastify/sqlite` supports both callback and promise APIs — always use
  `promiseApi: true` for `async/await`.

---
