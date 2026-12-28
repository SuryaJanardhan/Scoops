import { readCourse } from '../../packages/core/src/course-data.mjs'

export const dockerGroups = readCourse(`
# Containers & Images
## Core Concepts
? What do containers on the same Linux host share? | The host OS kernel | A full copy of the guest OS kernel | Only the physical network card | Containers isolate user-space views with namespaces while sharing one kernel.
? Why can ten containers share the same base image without copying it ten times? | Image layers are read-only and shared; each container adds a thin writable layer | Docker zips the image into RAM once per hour | Containers disable all filesystem writes | Copy-on-write copies only files a container modifies.
? You run a Linux container image on a macOS laptop. What makes that possible? | Docker Desktop runs a lightweight Linux VM to provide a Linux kernel | macOS natively executes Linux ELF binaries directly | Docker recompiles the image into Swift bytecode | Containers always need a matching kernel underneath.
### containers-vs-vms | Containers vs Virtual Machines
Think of moving into a new apartment versus building a whole separate house. An apartment shares the building foundation, plumbing, and electricity with neighbors, while keeping your own locked rooms and furniture. A house has its own private foundation and utilities from the ground up.
A container is a lightweight isolated process that shares the host operating system kernel (the core manager of CPU, memory, and hardware) while keeping its own private view of files, processes, and network ports. A virtual machine (VM) emulates full hardware and boots its own separate guest OS kernel on top of a hypervisor.
Look at the table below comparing a single app launched in both. The VM must boot an entire guest kernel, so startup takes seconds and memory overhead sits in hundreds of megabytes. The container simply asks the existing host kernel for isolated namespaces (private views) and cgroups (CPU and memory caps), so it starts in milliseconds with minimal overhead.
Containers do not give the same hard isolation boundary as VMs. If a kernel vulnerability is exploited, a container shares that kernel with the host, which is why multi-tenant clouds often wrap containers inside lightweight VMs.
@ table | One web app: VM vs Container | Property | Virtual Machine | Container
OS Kernel | Separate guest kernel per VM | Shares host Linux kernel
Startup Time | Seconds to minutes | Milliseconds to ~1 second
Memory Overhead | High (guest OS + drivers) | Low (app + runtime libs)
Isolation Boundary | Hardware virtualization | Namespaces + cgroups
### images-layers | Images, Layers & Copy-on-Write
Picture a stack of clear transparency sheets on a projector. The bottom sheet holds the OS files, the next holds Node.js, and the next holds your app code. You can read straight through the stack without redrawing the bottom sheets, and when you want to scribble notes, you lay one blank sheet on top.
A Docker image is a read-only template built from stacked filesystem layers, where each Dockerfile instruction adds a new layer storing only what changed. Copy-on-write (CoW) means a running container shares all read-only image layers beneath it and only copies a file into its thin top writable layer when that file is actually modified.
Follow the trace as a container starts from node:22 and edits config.json. First, it reads the base OS and Node runtime layers directly with zero copying. Next, when the app modifies config.json, Docker copies just that file into the container's writable top layer and edits the copy, leaving the shared base image untouched for every other container.
Deleting the container throws away its top writable layer immediately. Any database records or uploads that must survive a container restart belong in a volume or external store, never inside the container layer.
@ trace | Modifying one file inside a running container | Step | Image Layers (Read-Only) | Container Top Layer (Writable) | Other Containers See
Start container | Base OS + Node + App | Empty | Unchanged base layers
Read index.js | Served from App layer | Still empty | Same shared file
Edit config.json | Original untouched | Copied & updated config.json | Original config.json
Remove container | Kept in local image cache | Deleted permanently | Unaffected

## Building Images
? Why should you copy package.json and run npm install before copying your source code? | Changing app code will not invalidate the cached dependency layer | Docker refuses to copy source files before JSON files | It encrypts node_modules inside the base OS layer | Cache invalidation cascades to every instruction after a changed layer.
? What is the main payoff of a multi-stage Dockerfile? | Ship only compiled output in a tiny runtime image without build tools | Allow one container to run two different OS kernels | Double the speed of container DNS lookups | Compilers and source files stay in the discarded build stage.
? You swap an unrelated comment in your app code and notice a 2-minute npm install re-runs on docker build. Which fix solves it? | Split COPY package.json and RUN npm install above COPY . . | Add --privileged to docker build | Rename the Dockerfile to Dockerfile.fast | Ordering stable dependencies earlier preserves the build cache.
### dockerfile-build-cache | Dockerfile & Build Cache
Imagine baking a cake where every step takes time, so you freeze completed steps in order. If you only change the frosting color at the end, you reuse the baked sponge layer instead of starting over from flour and eggs. If you change the flour, every step after it has to be redone.
A Dockerfile is a plain-text recipe describing how to assemble an image step by step. Docker's build cache reuses any layer whose instruction and input files have not changed since the previous build, and invalidates every step below the first change.
Trace the two builds in the table. When you put COPY package.json and RUN npm install before COPY . ., editing server.js skips the slow dependency install completely and only rebuilds the final copy step. Reversing the order forces Docker to re-download every package every time a single line of code changes.
Always pair COPY . . with a .dockerignore file excluding node_modules, .git, and local logs. Otherwise, huge or noisy local folders break the cache and bloat the image context.
@ table | Editing server.js with good vs bad layer order | Layer Order | Dependencies Changed? | Result on Rebuild
COPY . . then npm install | No (only server.js) | Cache miss: slow npm install re-runs
COPY package.json, npm install, then COPY . . | No (only server.js) | Cache hit: instant rebuild
Edit package.json | Yes | Cache invalidated at COPY package.json
### multi-stage-builds | Multi-Stage Builds
Think of constructing a wooden table in a workshop full of saws, clamps, and sawdust, then moving only the finished table into your living room. Your guests do not need a table saw sitting next to the dining chairs.
A multi-stage build uses multiple FROM statements inside one Dockerfile so a heavy builder stage compiles your app, and a minimal final stage copies only the compiled artifact (like a binary or dist/ folder) into a tiny runtime image.
In the example below, the builder stage starts from node:22-alpine (with compilers and devDependencies) and produces dist/. The final stage copies only dist/ and production dependencies into a slim image, dropping build tools, source code, and caches from what ships to production.
Smaller images pull faster across clusters, restart faster during traffic spikes, and expose a much smaller attack surface because shells and compilers are absent.
@ table | Builder stage vs Final production stage | Stage | Contents Included | Typical Purpose
Stage 1: builder | Source code, compilers, devDependencies | Compile TypeScript / Go / assets
Stage 2: runtime | Built dist/ or binary + minimal runtime | Ship to production registry
Discarded | Build cache, temp files, test tooling | Never enters final image

# Runtime & Storage
## Containers in Practice
? A container prints an error and stops immediately with exit code 137. What usually happened? | It received SIGKILL, commonly because it hit a memory (OOM) limit | It finished cleanly with zero errors | Its port was not exposed in the Dockerfile | Exit code 137 equals 128 + 9 (SIGKILL).
? When should you prefer a Docker named volume over a bind mount in production? | For persistent app data managed safely by Docker outside host directory paths | When you want live hot-reload from a laptop editor | To bypass Linux file permissions completely | Named volumes decouple storage from host source folders.
? Your app writes uploaded images to /app/uploads inside a container, and they vanish after redeploy. Why? | The files lived in the container's ephemeral writable layer instead of a volume | Docker deletes all PNG files during shutdown | Volumes automatically clear every night | Persistent data must be mounted outside the container layer.
### container-lifecycle | Container Lifecycle & Exit Codes
Picture a theater stage. A play is written in a script (image), the cast is rehearsing (running), paused backstage (stopped), or the show ends and the stage is swept clean (removed). Each curtain call leaves a single number explaining how the show ended.
The container lifecycle tracks a container from Created to Running, Paused, Exited, and Removed. When the container's main process (PID 1) stops, the container exits with a numeric exit code: 0 means clean success, 1 means an application error, and 128 + signal number means the OS killed it (137 for SIGKILL / out-of-memory, 143 for graceful SIGTERM).
Look at the table below showing the most common exit codes you will debug in production. Because a container stays alive only while PID 1 is running, launching a background daemon that exits immediately causes the container to stop right away.
Always handle SIGTERM gracefully in PID 1 so your server finishes in-flight requests and closes database connections before Docker sends a hard SIGKILL after the grace period (10 seconds by default).
@ trace | Common container lifecycle transitions & codes | State | Trigger | Main Process (PID 1) | Meaning
Running | docker run | Active | Serving requests normally
Exited (0) | App returns 0 | Stopped | Clean finish
Exited (1) | Uncaught exception | Stopped | App bug or bad config
Exited (137) | OOM killer / SIGKILL | Killed | Out of memory or hard stop
### volumes-bind-mounts | Volumes & Bind Mounts
Imagine keeping your personal notebook in a locked desk drawer that stays in the office even when you swap laptops. Even if your old laptop dies and gets replaced, you open the drawer and all your notes are still right there.
A volume is Docker-managed persistent storage stored outside a container's writable layer, so data survives container replacement and removal. A bind mount links a specific folder on the host machine (like ./src on your laptop) straight into the container path.
Use the table below to pick the right mount. Bind mounts shine during local development when you edit code on your host and want instant hot-reload inside the container. Named volumes shine for databases and uploads because Docker manages permissions, location, and backups independently of your host layout.
Never mount an empty named volume over a non-empty code folder expecting live edits, or conversely, remember that a bind mount of an empty host folder hides whatever files the image originally had at that path.
@ table | Comparing container storage options | Storage Type | Managed By | Survives Container Removal? | Best Use Case
Writable Layer | Container itself | No | Scratch / temp files
Named Volume | Docker engine | Yes | Databases & persistent app state
Bind Mount | Host filesystem path | Yes | Local dev source-code hot-reload

# Networking & Compose
## Multi-Container Apps
? On a user-defined Docker bridge network, how should an api container reach a postgres container? | By its service or container name (e.g. postgres:5432) | By hardcoding the container's current IP address | By using localhost:5432 inside the api container | Embedded DNS resolves container names on user-defined bridges.
? Inside a container, what does localhost refer to? | That container's own loopback network namespace, not the host or sibling containers | The host laptop automatically | Every container running on the same machine | Each container has its own isolated network namespace.
? You publish -p 8080:80 on a web container. Which port do browsers on your host laptop open? | Port 8080 on the host, which forwards to port 80 inside the container | Port 80 directly on the host | Port 8080 inside the container only | The syntax is always hostPort:containerPort.
### docker-networking | Bridge, Host & User-Defined Networks
Think of an apartment intercom system. Every apartment has its own private phone line (network namespace). Calling localhost dials your own kitchen phone, not your neighbor's apartment. To reach your neighbor, you dial their apartment name through the building switchboard (a user-defined bridge network).
Docker networking connects containers via virtual networks. The default bridge connects containers only by IP, whereas a user-defined bridge includes embedded DNS so containers reach each other by name. Host mode removes network isolation so the container shares the host's IP and ports directly.
Trace the comparison table below. When you run with -p 8080:80 on a bridge network, traffic arriving on host port 8080 is forwarded to container port 80. In host mode, no port mapping is needed because the app binds directly to the host interface, faster, but ports can collide between containers.
A classic beginner bug is configuring an API container to connect to postgres://localhost:5432. Inside the API container, localhost means itself, not the database container, use the service name (db or postgres) on the shared user-defined network instead.
@ table | Comparing Docker network drivers | Driver | DNS Name Resolution | Port Mapping Needed? | Typical Use Case
Default bridge | No (IP only) | Yes (-p host:container) | Legacy quick runs
User-defined bridge | Yes (by name) | Yes (for external access) | Multi-container apps on one host
Host | Uses host DNS | No (shares host ports) | Max network perf / system tools
None | Disabled | N/A | Fully isolated batch jobs
### docker-compose | Docker Compose & Service Discovery
Picture a restaurant opening shift. Instead of texting five different staff members individually every morning with instructions on which ovens, counters, and registers to use, the manager follows one opening checklist that starts everything together in the right order.
Docker Compose is a tool that defines and runs a multi-container application from a single compose.yml file, automatically creating a shared user-defined network, named volumes, port mappings, and startup dependencies.
In the trace below, running docker compose up starts the database, waits for its healthcheck to pass (when depends_on uses condition: service_healthy), and then starts the web API wired to db:5432 over the auto-created network. Running docker compose down stops and removes containers while keeping named volumes safe unless you pass -v.
Remember that plain depends_on without a healthcheck only waits for the database container to start, not for Postgres to finish booting and accept connections, always add a healthcheck for reliable startup.
@ trace | docker compose up lifecycle | Step | Network | Database (db) | Web API (api)
Parse compose.yml | Plan app_default | Volume mounted | Config loaded
Start db | Embedded DNS ready | Boots + runs healthcheck | Waiting
db healthy | Name db resolves | Accepting port 5432 | Starts & connects to db:5432
docker compose down | Removed | Stopped (volume kept) | Stopped & removed
`)
