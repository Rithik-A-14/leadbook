FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY packages/server/package.json packages/server/package-lock.json ./packages/server/
RUN npm --prefix packages/server ci --omit=dev

COPY packages/server ./packages/server

WORKDIR /app/packages/server
ENV NODE_ENV=production
EXPOSE 4000

CMD ["sh", "-c", "node src/db/migrate.js && node src/index.js"]
