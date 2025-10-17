<!-- TODO CHANGE README -->

# Transcendence – Backend (Fastify + TypeScript + SQLite)

This document explains the backend stack, how it’s wired in Docker with Nginx, the project structure, how to run it, and how to extend it safely.

---

## 🔧 Tech Stack (minimal & subject-compliant)

- **Node.js + TypeScript** — runtime + types for the server.
- **Fastify** — lightweight, high‑performance web framework (required by subject).
- **SQLite** — single-file SQL database (required by subject).
- **better-sqlite3** — fast, simple SQLite driver for Node.
- **Docker + Docker Compose** — reproducible dev/VM environment.
- **Nginx** — reverse proxy: routes `/api/*` to backend; `/` to frontend/Vite.

No ORMs, no “do‑everything” frameworks. SQL is written explicitly and migrations are plain `.sql` files.

---

## 🧭 Architecture Overview

- **Nginx** (container) receives all requests:
  - `/` → Frontend (Vite dev server in dev)
  - `/api/*` → Backend (Fastify, port 3000)
- **Backend** interacts with **SQLite** via a file on disk, bind‑mounted at `./data/sqlite/app.db` (so it persists and is easy to copy/backup).
- **Bootstrap** (on backend start) auto‑applies any new `sql/*.sql` files exactly once (tiny migration system).

---

## 📁 Project Structure (backend)

```
backend/
  Dockerfile
  .dockerignore
  package.json
  tsconfig.json
  src/
    index.ts          # app entry: create Fastify, register routes, start server
    bootstrap.ts      # runs new SQL files once (minimal migrations)
    db.ts             # SQLite connection + helpers (run/get/all/transaction)
    routes/
      health.ts       # GET /health and GET /api/health
      users.ts        # example CRUD: GET/POST /api/users
    types/
      fastify.d.ts    # type augmentation to add fastify.db
  sql/
    001_schema.sql    # initial schema + migrations ledger
```

**Key paths mounted in Docker Compose**

- Host: `./data/sqlite` → Container: `/app/data/sqlite` (DB file lives here)
- Host: `./backend/sql` → Container: `/app/sql` (read‑only SQL scripts)

---

## ⚙️ Environment Variables

We don’t use `dotenv`. Compose injects env vars from the root `.env`.

Minimal required keys:

```
BACKEND_PORT=3000
SQLITE_PATH=/app/data/sqlite/app.db
LOG_LEVEL=info
```

> `NODE_ENV=production` is set in the image. Nginx and frontend use their own vars as before.

---

## 🧩 Docker Compose & Nginx (summary)

**docker-compose.yml (relevant parts)**

```yaml
services:
  backend:
    build: ./backend
    container_name: transcendence-backend
    env_file:
      - .env
    environment:
      NODE_ENV: production
    volumes:
      - ./data/sqlite:/app/data/sqlite
      - ./backend/sql:/app/sql:ro
    expose:
      - "3000"
    restart: unless-stopped

  reverse-proxy:
    image: nginx:stable-alpine
    container_name: transcendence-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - ./nginx/certs:/etc/nginx/certs:ro
    depends_on:
      - frontend
      - backend
```

**nginx/nginx.conf (relevant block)**

```nginx
location /api/ {
  proxy_pass         http://backend:3000/;  # use service name
  proxy_http_version 1.1;
  proxy_set_header   Host $host;
  proxy_set_header   X-Real-IP $remote_addr;
  proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header   X-Forwarded-Proto $scheme;
  proxy_set_header   Upgrade $http_upgrade;
  proxy_set_header   Connection "upgrade";
}
```

---

## 🚀 How to Run

1) Ensure directories & env:
```bash
mkdir -p ./data/sqlite
# .env at repo root includes BACKEND_PORT, SQLITE_PATH, LOG_LEVEL
```

2) Build & start:
```bash
docker compose up -d --build
# or: make up
```

3) Test endpoints (through Nginx/HTTPS if configured):
```bash
curl -s https://localhost/api/health
curl -s https://localhost/api/users
curl -s -X POST https://localhost/api/users   -H 'Content-Type: application/json'   -d '{"username":"alice"}'
```

> First start will apply `sql/001_schema.sql`. Future `.sql` files are applied once on boot.

---

## 🔌 API Endpoints (initial set)

- `GET /health`
  Container liveness (no DB touch).
- `GET /api/health`
  App + DB connectivity check.
- `GET /api/users`
  List users.
- `POST /api/users` (`{ "username": "alice" }`)
  Create user; returns `201` on success, `409` if username exists.

Fastify uses JSON Schema validation to reject invalid payloads automatically.

---

## 🗃️ Database & Migrations

- **SQLite file:** `/app/data/sqlite/app.db` (bind‑mounted from `./data/sqlite/app.db`)
- **Migration flow:** add a new `sql/00X_some_change.sql` → restart container → bootstrap applies it once and records it in `_migrations`.

**Initial schema (001_schema.sql):**
- `users (id, username UNIQUE, created_at)`
- `_migrations` ledger

---

## 💾 Backup & Restore (SQLite)

- **Backup (simple copy):**
```bash
cp ./data/sqlite/app.db ./backups/sqlite/app_$(date +%Y%m%d_%H%M%S).db
```
- **Restore:**
```bash
# Stop stack (to avoid writes)
docker compose down
cp ./backups/sqlite/<file>.db ./data/sqlite/app.db
docker compose up -d
```

> For safety, always stop the backend before restoring the DB file.

---

## 🧱 Extending the Backend

1) **Add a table**: create a new file `sql/002_add_<table>.sql`.
2) **Add routes**: create `src/routes/<feature>.ts` and register it in `src/index.ts`.
3) **Use DB helpers** in routes: `fastify.db.get`, `.all`, `.run`.
4) **Validate input** with a JSON schema on each route.

Keep each feature small and self‑contained.

---

## 🩺 Troubleshooting

- **502 / Bad Gateway** from Nginx
  - Check backend logs: `docker compose logs -f backend`
  - Confirm `/api/` proxy block targets `http://backend:3000/` (service name).
- **DB file not created**
  - Ensure host dir exists: `mkdir -p ./data/sqlite`
  - Check container can write to `/app/data/sqlite` (bind mount ok).
- **Duplicate username returns 500**
  - Should be 409. Ensure you’re running the TS version in this repo; old JS code handled it differently.
- **Migrations didn’t apply**
  - Ensure new file name sorts after the last (e.g., `002_*.sql`), and the SQL is valid.

---

## 📌 Notes

- We don’t use `dotenv`; all config is provided by Compose.
- `NODE_ENV=production` is set in the image; logging level is controlled via `LOG_LEVEL`.
- For production static serving, switch Nginx to serve the built frontend from `/usr/share/nginx/html` and stop proxying to Vite.

---

**Questions?** Ping the team. This backend is intentionally tiny so anyone can read it in one sitting and extend it confidently.
