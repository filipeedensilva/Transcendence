# ---------- development stage ----------
FROM node:20-slim

# Install native deps for better-sqlite3
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 make g++ \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package.json & package-lock.json first for caching
COPY package*.json ./
COPY package-lock.json ./
COPY tsconfig.json ./
RUN npm install

# Copy backend code
COPY pong-app/src ./src
COPY pong-app/sqlite ./sqlite

# Expose app port
EXPOSE 3000

# Default command for dev: use ts-node or nodemon
CMD ["npx", "ts-node", "src/index.ts"]
