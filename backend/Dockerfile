# ---------- development stage ----------
FROM node:20-slim AS build

# Install native deps for better-sqlite3
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 make g++ curl \
		&& rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package.json & package-lock.json first for caching
COPY package*.json ./
COPY tsconfig.json ./
RUN npm ci

# Copy backend code (only needed for production)
COPY src ./src
COPY sqlite ./sqlite

RUN npm run build

FROM node:20-slim AS prod

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 make g++ curl \
		&& rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY --from=build /app/sqlite ./sqlite

# Expose app port
EXPOSE 3000


# Default command for dev: use ts-node or nodemon
CMD ["node", "dist/index.js"]
