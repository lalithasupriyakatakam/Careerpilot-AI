FROM node:20-alpine AS base
WORKDIR /app

COPY backend/package*.json ./
RUN npm ci

COPY backend/ .
RUN npx prisma generate
RUN npm run build

EXPOSE 4000
CMD ["node", "dist/server.js"]
