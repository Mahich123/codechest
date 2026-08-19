# Build from the repo root:
#   docker build -f packages/frontend/Dockerfile -t codechest-client .
FROM oven/bun:1.3-alpine

WORKDIR /app

# Workspace root manifest + lockfile, then the frontend's own manifest.
# Copied before src so the install layer stays cached across source edits.
COPY package.json bun.lock ./
COPY packages/frontend/package.json ./packages/frontend/

RUN bun install

COPY packages/frontend ./packages/frontend

WORKDIR /app/packages/frontend

EXPOSE 5173

# --host binds 0.0.0.0 so the port is reachable from outside the container.
CMD ["bun", "run", "dev", "--host"]
