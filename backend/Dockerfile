# ---------- development stage ----------
FROM node:20-slim

# Install native deps for better-sqlite3
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 make g++ curl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package.json & package-lock.json first for caching
COPY package*.json ./
COPY tsconfig.json ./
RUN npm ci --only=dev
RUN npm install

# # Copy backend code (only needed for production)
# COPY src ./src
# COPY sqlite ./sqlite

# Expose app port
EXPOSE 3000

# Default command for dev: use ts-node or nodemon
CMD ["npm", "run", "dev"]
