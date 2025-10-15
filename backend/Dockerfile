# # ---------- build stage ----------
# FROM node:20-slim AS build

# # native deps so better-sqlite3 can install (prebuilt is used when available)
# RUN apt-get update && apt-get install -y --no-install-recommends \
#     ca-certificates python3 make g++ \
#  && rm -rf /var/lib/apt/lists/*

# WORKDIR /app

# # install deps (including dev for TypeScript build)
# COPY package.json package-lock.json* ./
# RUN npm ci

# # copy source + tsconfig + sql
# COPY tsconfig.json ./
# COPY src ./src
# COPY sql ./sql

# # compile TypeScript to ./dist
# RUN npm run build

# # prune dev deps for a lean runtime
# RUN npm prune --omit=dev

# # ---------- runtime stage ----------
# FROM node:20-slim

# WORKDIR /app
# ENV NODE_ENV=production

# # copy production node_modules and built JS
# COPY --from=build /app/node_modules ./node_modules
# COPY --from=build /app/dist ./dist
# COPY --from=build /app/sql ./sql

# # run as non-root
# USER node

# EXPOSE 3000
# CMD ["node", "dist/index.js"]



# ---------- development stage ----------
FROM node:20-slim

# Install native deps for better-sqlite3
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates python3 make g++ \
 && rm -rf /var/lib/apt/lists/*

# Expose app port
EXPOSE 3000

# Default command for dev: use ts-node or nodemon
CMD ["npx", "ts-node", "src/index.ts"]
