FROM node:lts-alpine
WORKDIR /app

# Install deps first for caching
COPY package*.json ./
RUN npm install

# App sources
COPY . .

EXPOSE 5173
CMD ["npm","run","dev","--","--host","0.0.0.0"]
