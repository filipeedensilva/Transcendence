# 🏓 Transcendence – Backend (Fastify + TypeScript + SQLite)

Minimal backend setup using **Fastify**, **TypeScript**, and **better-sqlite3**, containerized with **Docker** and proxied via **Nginx**.

---

## ⚙️ Tech Stack

| Component            | Purpose                                    |
| -------------------- | ------------------------------------------ |
| **Fastify**          | Lightweight HTTP server framework          |
| **TypeScript**       | Type-safe backend development              |
| **SQLite**           | Lightweight SQL database (file-based)      |
| **better-sqlite3**   | Fast synchronous SQLite driver for Node    |
| **Docker + Compose** | Reproducible multi-container environment   |
| **Nginx**            | Reverse proxy between frontend and backend |

---

## 📁 Directory Layout

```
42_6_transcendence/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── BACKEND_README.md
│   ├── src/
│   │   ├── index.ts                # Fastify server setup
│   │   └── db/
│   │       ├── db.ts               # SQLite initialization and schema
│   │       └── utils.ts            # DB helper utilities
│   └── routes/
│       ├── index.ts                # Root route (/api)
│       ├── tournament.ts           # Tournament routes
│       └── utils.ts                # Shared Fastify handlers/utilities
├── frontend/                       # Vite + TS frontend
├── nginx/                          # Nginx configuration and certs
├── pong-game/                      # Local pong implementation
├── resources/                      # Docs, references, subject PDFs
├── docker-compose.yml
├── Makefile
├── .env.schema
└── README.md
```

---

## 🚀 Running the Project

1. **Create your `.env` file**

   Copy `.env.schema` and fill any required values:

   ```bash
   cp .env.schema .env
   ```

2. **Start Docker environment**

   ```bash
   make
   ```

   or:

   ```bash
   docker compose up -d --build
   ```

3. **Check containers**

   ```bash
   docker ps
   ```

   You should see backend, frontend, and nginx containers running.

4. **Verify backend**

   * Visit [https://localhost/api](https://localhost/api)
   * Test endpoints:

     * `/api/tournament`
     * `/api/tournament/:id`

---

## 🧩 Backend Overview

* **SQLite database** initialized automatically from `backend/src/db/db.ts`
* **Pragmas** ensure performance and integrity:

  * `journal_mode = WAL`
  * `foreign_keys = ON`
  * `busy_timeout = 5000`
  * `synchronous = NORMAL`
* **Tables created:**

  * `users`
  * `tournaments`
  * `matches`
  * `tournament_players`
* **Foreign keys** and constraints are enforced on initialization.

---

## 🧱 Development Notes

### Adding Dependencies

To install new packages inside the backend container:

```bash
docker exec -it transcendence-backend sh
npm install <package>
```

`package.json` and `package-lock.json` are automatically updated.
Next rebuild (`make` or `docker compose up --build`) will include them permanently.

---

## 🧪 How to Test

1. Run backend via Docker (`make`).
2. Confirm containers:

   ```bash
   docker ps
   ```
3. Check backend availability:

   * [https://localhost/api](https://localhost/api)
   * [https://localhost/api/tournament](https://localhost/api/tournament)
   * [https://localhost/api/tournament/1](https://localhost/api/tournament/1)

4. Test Database setters and Getters:
   Uncomment testDatabase() from src/index.ts
   ```bash
   docker logs backend
   ```

---

## 🩺 Troubleshooting

| Issue                                   | Check                                                             |
| --------------------------------------- | ----------------------------------------------------------------- |
| **502 Bad Gateway**                     | Backend container running? Logs: `docker compose logs -f backend` |
| **DB not created**                      | Ensure `sqlite/` path exists and writable                         |
| **Container rebuilds missing packages** | Reinstall inside container (`npm install <pkg>`) and rebuild      |

---

## 🧠 Tips

* `backend/src/db/db.ts` handles **database creation and schema setup** — no migrations yet.
* Exported helpers from `db/utils.ts` simplify queries and prepared statements.
* Future routes should **take `db` as a parameter** for easier testing and dependency injection.

---
