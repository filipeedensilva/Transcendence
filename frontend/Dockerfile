FROM node:lts-alpine
WORKDIR /app

# Install deps first for caching
COPY package*.json ./
RUN npm ci

# App sources
COPY . .
RUN npm run build

# CMD ["npm","run","dev","--","--host","0.0.0.0"]
