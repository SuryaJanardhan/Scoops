import type { CodeSnippet } from '@scoops/core/code-examples'

export const dockerSnippets: Record<string, readonly CodeSnippet[]> = {
  'containers-vs-vms': [
    {
      label: 'shell · Run club-reg & compare Linux kernel',
      code: `# Start two isolated copies of the club registration app on one Linux host
docker run -d --name reg-photo -p 8081:3000 club-reg:1.0
docker run -d --name reg-robo  -p 8082:3000 club-reg:1.0

# Confirm both share the exact same host Linux kernel
docker exec reg-photo uname -r
uname -r`,
    },
    {
      label: 'output · Expected CLI output',
      code: `a1b2c3d4e5f6...
f6e5d4c3b2a1...
6.8.0-45-generic
6.8.0-45-generic`,
    },
  ],
  'images-layers': [
    {
      label: 'shell · Inspect club-reg layers & writable top size',
      code: `# View each read-only layer in club-reg:1.0
docker history --no-trunc=false club-reg:1.0

# Edit config.json inside reg-a only, then compare writable layer sizes (-s)
docker exec reg-a sh -c 'echo "{\\"club\\":\\"photo\\"}" > /app/config.json'
docker ps -s --format "table {{.Names}}\\t{{.Size}}"`,
    },
    {
      label: 'output · Expected CLI output',
      code: `NAMES       SIZE
reg-a       28B (virtual 52.1MB)   # 1 file copied up into writable layer
reg-b       0B (virtual 52.1MB)    # untouched, shares base layers only`,
    },
  ],
  'dockerfile-build-cache': [
    {
      label: 'Dockerfile (cache-friendly order)',
      code: `FROM node:22-alpine
WORKDIR /app

# 1. Copy dependency manifests FIRST so server.js edits reuse npm ci
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 2. Copy app source LAST
COPY server.js ./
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
      label: 'shell · Rebuild after editing only server.js',
      code: `docker build -t club-reg:1.0 .`,
    },
    {
      label: 'output · Expected build cache log',
      code: `=> [2/4] COPY package.json package-lock.json ./   CACHED
=> [3/4] RUN npm ci --omit=dev                    CACHED
=> [4/4] COPY server.js ./                        0.0s  # rebuilt only this layer
=> naming to docker.io/library/club-reg:1.0       0.0s`,
    },
  ],
  'multi-stage-builds': [
    {
      label: 'Dockerfile (multi-stage build for club-reg)',
      code: `# Stage 1: heavy builder (~480 MB: TypeScript compiler + devDependencies)
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: slim runtime (~52 MB: compiled /app/dist only)
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
    },
    {
      label: 'shell · Compare single-stage vs multi-stage size',
      code: `docker build --target builder -t club-reg:builder .
docker build -t club-reg:1.0 .
docker images club-reg --format "table {{.Repository}}:{{.Tag}}\\t{{.Size}}"`,
    },
    {
      label: 'output · Expected CLI output',
      code: `REPOSITORY:TAG      SIZE
club-reg:builder    480MB
club-reg:1.0        52MB`,
    },
  ],
  'container-lifecycle': [
    {
      label: 'shell · Inspect exit codes 137 & 143 on club-reg',
      code: `# Distinguish OOM kill (137, oom=true) from stop timeout (137, oom=false)
docker inspect club-reg --format '{{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'

# View recent startup or crash logs
docker logs --tail 20 club-reg

# Graceful stop (sends SIGTERM -> 143, waits 10s, then SIGKILL -> 137)
docker stop club-reg
docker rm club-reg`,
    },
    {
      label: 'output · Expected inspect output',
      code: `# Hit 256 MB memory limit (OOM killer sent SIGKILL):
exited exit=137 oom=true

# Clean shutdown triggered by docker stop (SIGTERM handled or default):
exited exit=143 oom=false

# Ignored SIGTERM for 10s, Docker forced SIGKILL:
exited exit=137 oom=false`,
    },
  ],
  'volumes-bind-mounts': [
    {
      label: 'shell · Named volume (persistence) vs bind mount (dev)',
      code: `# 1. Create a named volume for Postgres student registrations
docker volume create club_data
docker run -d --name db \\
  -e POSTGRES_DB=clubs \\
  -e POSTGRES_PASSWORD=secret \\
  -v club_data:/var/lib/postgresql/data \\
  postgres:16-alpine

# 2. Remove & recreate db: student rows in club_data survive
docker stop db && docker rm db
docker run -d --name db \\
  -e POSTGRES_DB=clubs \\
  -e POSTGRES_PASSWORD=secret \\
  -v club_data:/var/lib/postgresql/data \\
  postgres:16-alpine

# 3. Local dev bind mount (live edits to ./src sync into container)
docker run -d --name dev-reg -p 8080:3000 -v "$(pwd)/src:/app/src" club-reg:dev`,
    },
    {
      label: 'output · Verify club_data volume survives container rm',
      code: `club_data
docker volume ls --filter name=club_data
DRIVER    VOLUME NAME
local     club_data   # still present after docker rm db`,
    },
  ],
  'docker-networking': [
    {
      label: 'shell · User-defined bridge with embedded DNS',
      code: `# Create an isolated bridge network with automatic name lookup
docker network create club_net

docker run -d --name db --network club_net \\
  -e POSTGRES_DB=clubs -e POSTGRES_PASSWORD=secret \\
  postgres:16-alpine

docker run -d --name api --network club_net \\
  -e DATABASE_URL=postgres://postgres:secret@db:5432/clubs \\
  -p 8080:3000 club-reg:1.0

# Inside api, "db" resolves via embedded DNS (never localhost!)
docker exec api getent hosts db`,
    },
    {
      label: 'output · Expected DNS lookup inside api',
      code: `172.18.0.2      db

# Meanwhile from your laptop browser (outside club_net):
# http://localhost:8080  -->  forwards to api:3000`,
    },
  ],
  'docker-compose': [
    {
      label: 'compose.yml (club-reg full stack)',
      code: `services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: clubs
      POSTGRES_PASSWORD: secret
    volumes:
      - club_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d clubs"]
      interval: 5s
      retries: 5

  api:
    build: .
    ports:
      - "8080:3000"
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/clubs
    depends_on:
      db:
        condition: service_healthy

volumes:
  club_data:`,
    },
    {
      label: 'shell · Start, verify health & tear down safely',
      code: `docker compose up -d --build
docker compose ps
docker compose down          # keeps club_data volume`,
    },
    {
      label: 'output · Expected docker compose ps output',
      code: `NAME             IMAGE                STATUS                    PORTS
club-reg-db-1    postgres:16-alpine   Up 8 seconds (healthy)    5432/tcp
club-reg-api-1   club-reg-api         Up 2 seconds              0.0.0.0:8080->3000/tcp`,
    },
  ],
}
