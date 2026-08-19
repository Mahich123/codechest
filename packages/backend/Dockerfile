FROM oven/bun:1.3-alpine

WORKDIR /app

COPY package.json bun.lock ./
COPY packages/backend/package.json ./packages/backend/

RUN bun install

COPY packages/backend/src ./packages/backend/src
COPY packages/backend/drizzle ./packages/backend/drizzle

WORKDIR /app/packages/backend

USER bun
EXPOSE 3000

# Apply pending migrations, then serve.
CMD ["sh", "-c", "bun run src/db/migrate.ts && bun run src/index.ts"]
