import type { CodeSnippet } from '@scoops/core/code-examples'

export const dockerSnippets: Record<string, readonly CodeSnippet[]> = {
  'containers-vs-vms': [
    {
      label: 'shell · Run & inspect a container',
      code: `# Run an isolated NGINX container in detached mode
docker run -d --name web -p 8080:80 nginx:alpine

# Check running containers & resource usage
docker ps
docker stats --no-stream web

# Compare its kernel with your host (Linux shares the exact same kernel)
docker exec web uname -r
uname -r`,
    },
  ],
  'images-layers': [
    {
      label: 'shell · Inspect image layers & writable size',
      code: `# See every read-only layer and how much size each added
docker history node:22-alpine

# Check the thin writable layer size (-s) of running containers
docker ps -s

# List local images & remove dangling unused layers
docker images
docker image prune`,
    },
  ],
  'dockerfile-build-cache': [
    {
      label: 'Dockerfile (cache-friendly order)',
      code: `FROM node:22-alpine
WORKDIR /app

# 1. Copy dependency manifests FIRST so code edits reuse the npm layer
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 2. Copy app source LAST
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]`,
    },
    {
      label: '.dockerignore',
      code: `node_modules
.git
.env
*.log
dist`,
    },
    {
      label: 'shell · Build & tag',
      code: `docker build -t my-api:1.0.0 .`,
    },
  ],
  'multi-stage-builds': [
    {
      label: 'Dockerfile (multi-stage build)',
      code: `# Stage 1: heavy builder (compilers + devDependencies)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: tiny runtime image (dist/ only — no source or build tools)
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]`,
    },
  ],
  'container-lifecycle': [
    {
      label: 'shell · Debug exits & logs',
      code: `# Inspect exit code (0=clean, 1=app bug, 137=SIGKILL/OOM, 143=SIGTERM)
docker inspect web --format '{{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'

# Follow live logs or view last 50 lines
docker logs -f --tail 50 web

# Graceful stop (sends SIGTERM, waits 10s, then SIGKILL)
docker stop web
docker rm web`,
    },
  ],
  'volumes-bind-mounts': [
    {
      label: 'shell · Named volume (prod) vs bind mount (dev)',
      code: `# Create and mount a named volume for persistent Postgres data
docker volume create pg_data
docker run -d --name db \\
  -e POSTGRES_PASSWORD=secret \\
  -v pg_data:/var/lib/postgresql/data \\
  postgres:16-alpine

# Local dev bind mount (live edits from ./src sync immediately)
docker run -d --name dev-api \\
  -p 3000:3000 \\
  -v "$(pwd)/src:/app/src" \\
  my-api:dev`,
    },
  ],
  'docker-networking': [
    {
      label: 'shell · User-defined bridge with embedded DNS',
      code: `# Create an isolated bridge network with automatic name lookup
docker network create app_net

docker run -d --name db --network app_net postgres:16-alpine
docker run -d --name api --network app_net \\
  -e DATABASE_URL=postgres://postgres:secret@db:5432/app \\
  -p 8080:3000 my-api:1.0.0

# Inside api, "db" resolves via Docker's embedded DNS (never localhost!)
docker exec api ping -c 2 db`,
    },
  ],
  'docker-compose': [
    {
      label: 'compose.yml',
      code: `services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: app
      POSTGRES_PASSWORD: secret
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d app"]
      interval: 5s
      retries: 5

  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/app
    depends_on:
      db:
        condition: service_healthy

volumes:
  pg_data:`,
    },
    {
      label: 'shell · Daily Compose commands',
      code: `docker compose up -d --build   # build & start stack
docker compose logs -f api     # tail API logs
docker compose ps              # check health status
docker compose down            # stop & remove (keeps pg_data volume)`,
    },
  ],
}
