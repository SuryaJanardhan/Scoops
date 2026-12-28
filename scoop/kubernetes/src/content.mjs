import { readCourse } from '../../packages/core/src/course-data.mjs'

export const k8sGroups = readCourse(`
# Cluster Foundations
## Architecture
? Which Kubernetes component stores the cluster's desired and live state as the single source of truth? | etcd | kube-proxy | containerd | Only the API server reads and writes cluster state inside etcd.
? What happens when a Pod crashes inside a Deployment configured with replicas: 3? | The controller notices live count dropped to 2 and schedules a replacement Pod | All three Pods are permanently deleted | The Ingress rewrites YAML back to replicas: 2 | Kubernetes constantly reconciles actual state toward desired state.
? You run kubectl apply on a new Deployment, and the Pod stays stuck in Pending. Which control-plane component has not placed it yet? | The kube-scheduler | kube-proxy | The Ingress controller | Scheduling assigns a Pod to a specific worker node with enough capacity.
### k8s-architecture | Control Plane & Worker Nodes
Think of a busy shipping port. The control tower (control plane) checks the master clipboard (etcd), assigns incoming containers to open dock cranes (worker nodes), and continuously sends replacement cranes whenever one breaks down. Workers simply run the cargo they are assigned.
A Kubernetes cluster splits into a control plane (the brain that stores desired state in etcd, exposes the API server, schedules Pods with kube-scheduler, and runs reconciliation loops via controller-manager) and worker nodes (machines running kubelet, kube-proxy, and a container runtime such as containerd).
Follow the trace below when you submit kubectl apply for 3 replicas. The API server validates and writes the desire into etcd. The controller-manager notices 0 running Pods versus 3 desired and creates 3 Pod objects. The kube-scheduler assigns each Pod to a worker node, and each node's kubelet pulls the image and starts the container.
Never talk to worker nodes directly to edit running containers. Manual fixes get overwritten immediately by the control plane's reconciliation loop, always update the declarative YAML in the API server instead.
@ trace | How a Deployment reaches 3 running Pods | Step | Control Plane | Worker Nodes | Live Replicas
kubectl apply | API server saves desired=3 in etcd | Waiting | 0 / 3
Reconcile | Controller creates 3 Pod objects | Waiting | 0 / 3
Schedule | kube-scheduler picks nodes | kubelet pulls image & starts | 3 / 3
Node dies | Controller detects missing Pod | Schedules replacement on healthy node | 2 → 3 / 3
### pods-labels-selectors | Pods, Labels & Selectors
Picture a lunchbox (Pod) holding one main sandwich (your app container) and sometimes a small sauce cup (a tightly coupled helper container) that always travels together and shares the same napkin and table.
A Pod is the smallest deployable unit in Kubernetes, a wrapper around one or more tightly coupled containers that share the same IP address, network namespace, and mounted volumes. Labels are key-value tags (like app: api, env: prod) attached to Pods, and selectors are queries that group matching Pods for Services and Deployments.
Look at the table comparing Pod properties. Every Pod receives its own ephemeral cluster IP, meaning if a Pod dies and gets replaced, the new Pod gets a brand-new IP. Because hardcoding Pod IPs breaks instantly, Kubernetes controllers and Services rely on label selectors to find whichever healthy Pods currently match app: api.
Treat Pods as disposable cattle, never permanent pets. Do not deploy bare Pods directly in production because nothing recreates a standalone Pod when its node restarts, always wrap it in a Deployment or StatefulSet.
@ table | Why Services use labels instead of Pod IPs | Property | Direct Pod IP | Label Selector (app: api)
After Pod restart | Old IP dies; traffic fails | Service updates Endpoints automatically
Scaling 2 → 5 Pods | Client must learn 3 new IPs | Selector matches all 5 Pods automatically
Canary rollout | Manual traffic split | Shared label routes subset seamlessly

# Workloads & Rollouts
## Self-Healing Apps
? What is the main difference between a readinessProbe and a livenessProbe? | Readiness controls Service traffic; liveness restarts a stuck container | Liveness creates a new Service; readiness deletes the Deployment | Both reboot the entire worker node on failure | Failing readiness removes the Pod IP from Endpoints without killing it.
? Why do Deployments manage Pods through a ReplicaSet instead of creating Pods directly? | ReplicaSets track versioned Pod templates so rollouts and rollbacks stay clean | Pods cannot run on Linux without a ReplicaSet binary | Services refuse to route to Deployments | Each rollout creates a new ReplicaSet and shifts counts gradually.
? During a rolling update, your new Pod starts returning HTTP 500 on startup before its cache warms up. Which setting stops users from seeing errors? | Configure a readinessProbe so traffic waits until the Pod reports ready | Remove maxUnavailable from the Deployment | Increase CPU limits by 10x | Kubernetes only routes traffic to Pods passing readiness checks.
### deployments-rollouts | ReplicaSets & Deployments
Imagine swapping out three old cash registers in a busy store during rush hour. You never unplug all three at once and tell customers to leave. You plug in one new register, verify it prints receipts, redirect customers to it, and only then unplug an old one.
A ReplicaSet guarantees a specified number of identical Pod copies stay running. A Deployment sits one level above ReplicaSets to manage declarative updates, gradually scaling up a new versioned ReplicaSet while scaling down the old one for zero-downtime rolling updates and instant rollbacks.
Follow the trace below for a v1 → v2 rollout with 3 replicas. The Deployment creates a new ReplicaSet (v2), starts 1 v2 Pod, and waits until it becomes Ready. Once ready, it terminates 1 v1 Pod and repeats until all 3 replicas run v2. If v2 fails health checks, rollback scales v1 right back up.
Always pin explicit image tags (like api:v2.4.1) instead of latest. Using latest makes rollbacks ambiguous and hides which exact build is running across your cluster nodes.
@ trace | Zero-downtime rolling update (v1 → v2) | Step | ReplicaSet v1 | ReplicaSet v2 | Users See
Steady state | 3 Ready | 0 | 100% v1
Step 1 | 3 Ready | 1 Starting → Ready | ~75% v1, 25% v2
Step 2 | 2 Ready | 2 Ready | ~50% v1, 50% v2
Complete | 0 (kept for rollback) | 3 Ready | 100% v2
### probes-rollbacks | Rolling Updates, Readiness & Liveness Probes
Think of a restaurant host and a kitchen manager. The host (readinessProbe) checks whether a table is clean before seating new guests. The manager (livenessProbe) checks whether a chef is actually still awake and cooking, if not, the manager swaps in a fresh chef.
A readinessProbe tells Kubernetes when a container is ready to receive traffic from a Service (failing removes the Pod from Service Endpoints). A livenessProbe tells Kubernetes when a deadlocked container should be restarted. A startupProbe gives slow-booting apps extra time before liveness kicks in.
Compare the three probes in the table below. Never point a livenessProbe at a shared external database, if the database blips for 5 seconds, every single API Pod fails liveness and restarts simultaneously in a self-inflicted crash storm.
Keep readiness probes thorough enough to verify critical dependencies, while keeping liveness probes cheap and focused on whether the process itself is alive and responsive.
@ table | Choosing the right Kubernetes probe | Probe Type | Question It Answers | Action On Failure
startupProbe | Has the app finished initial boot? | Delays liveness/readiness; kills if timeout
readinessProbe | Can this Pod accept user traffic now? | Removes Pod from Service Endpoints
livenessProbe | Is the app process deadlocked or frozen? | Restarts the container

# Networking & Configuration
## Traffic & Config
? Which Kubernetes Service type exposes an app only inside the cluster on a stable virtual IP? | ClusterIP | NodePort | LoadBalancer | ClusterIP is the default internal-only Service type.
? Why should ConfigMaps be separated from container images? | Change environment settings without rebuilding and re-pushing the image | ConfigMaps automatically encrypt all values with KMS | Containers cannot read environment variables without them | ConfigMaps decouple configuration from immutable image artifacts.
? Your app has CPU request 250m and limit 1000m. Which value does the kube-scheduler use when deciding which node has room for the Pod? | The request (250m) | The limit (1000m) | The average of request and limit | Scheduling reserves resources based on requests; limits cap burst usage.
### services-ingress | Services (ClusterIP, NodePort, LoadBalancer)
Picture calling a company's main reception number instead of memorizing the changing desk extensions of individual employees. Employees join, leave, or move desks, yet the reception number never changes and always forwards you to someone available.
A Service gives a dynamic set of Pods matching a label selector one stable virtual IP and internal DNS name (like api.default.svc.cluster.local). ClusterIP keeps traffic internal, NodePort opens a high port (30000–32767) on every node, and LoadBalancer asks the cloud provider for an external load balancer.
Trace the table below from internal to public exposure. Use ClusterIP for internal microservices talking inside the cluster, NodePort for bare-metal debugging or custom routing, and LoadBalancer or Ingress to expose HTTP APIs cleanly to the internet.
Watch out for targetPort versus port on a Service: port is what callers dial on the Service IP, while targetPort is the port your container actually listens on inside the Pod.
@ table | Comparing Kubernetes Service types | Type | Reachable From | Typical Use Case
ClusterIP | Inside the cluster only | Internal APIs, Redis, DBs
NodePort | Every node's IP:30000–32767 | Local clusters / custom edge
LoadBalancer | Public cloud IP | Direct external TCP/UDP or Ingress backing
### ingress-routing | Ingress & Path Routing
Think of a shopping mall entrance directory. You enter through one front door (one public IP with TLS), check the sign, and walk straight to /shop, /api, or /docs, instead of building a separate street entrance and paying for a separate security guard for every single store.
An Ingress is an HTTP/HTTPS routing layer that sits in front of multiple Services, routing requests by hostname or URL path (for example, api.example.com → api-svc and /admin → admin-svc) while handling TLS termination in one place.
Look at the table below showing a single public IP serving three internal ClusterIP Services. Without Ingress, every public microservice would need its own expensive cloud LoadBalancer IP and its own TLS certificate configuration.
An Ingress YAML resource does nothing by itself, your cluster must have an Ingress controller (such as NGINX, Traefik, or Caddy) running to watch those rules and actually proxy the traffic.
@ table | Path and host routing behind one Ingress | Request | Matched Rule | Target Service
https://shop.test/ | Host shop.test, path / | web-svc:80
https://shop.test/api/orders | Host shop.test, path /api | api-svc:3000
https://admin.test/ | Host admin.test, path / | admin-svc:8080
### configmaps-secrets | ConfigMaps & Secrets
Imagine writing a recipe once, then pinning different sticky notes on the fridge for different kitchens: Mild Spice for Home, Extra Spicy for Catering. You never rewrite the printed cookbook just to tweak one setting.
A ConfigMap stores non-sensitive key-value configuration (feature flags, URLs, ports) separately from container images. A Secret holds sensitive data (API keys, DB passwords, TLS certificates) and can be injected into Pods as environment variables or mounted read-only files.
Trace the separation in the table below. Injecting config via ConfigMaps lets the exact same immutable Docker image move cleanly from staging to production just by swapping the attached ConfigMap and Secret.
Important security gotcha: default Kubernetes Secrets are only base64-encoded, NOT encrypted! Enable encryption at rest in etcd and use RBAC (or an external secrets manager like Vault/Cloud Secrets) in real production clusters.
@ table | ConfigMap vs Secret vs Image ENV | Source | Stored As | Intended Data | Safe for Sensitive Keys?
Dockerfile ENV | Baked into image layer | Static defaults | No
ConfigMap | Plain text in etcd | URLs, flags, config files | No
Secret | Base64 in etcd (encrypt at rest!) | Passwords, tokens, TLS certs | With encryption + RBAC
### requests-limits-hpa | Requests, Limits & Horizontal Autoscaling
Picture renting a desk at a coworking space. Your guaranteed desk space (request) is reserved strictly for you even when the office fills up. The ceiling on how many spare chairs you can borrow during a burst (limit) stops one team from taking over the whole floor.
Resource requests tell kube-scheduler how much CPU and memory to reserve for a Pod on a node. Resource limits cap how much a running container may consume (CPU gets throttled when hit; memory triggers an OOMKill exit code 137). A HorizontalPodAutoscaler (HPA) automatically adds or removes Pod replicas based on observed metrics like CPU utilization.
Follow the trace as traffic spikes on an API Deployment with CPU request 250m and target utilization 70%. When average CPU climbs to 210m (84%), the HPA scales replicas from 2 to 4, distributing load until usage settles back under target.
Never skip setting memory requests and limits in production, one leaking container without a memory limit can trigger the node's OOM killer and knock unrelated healthy Pods off the same machine.
@ trace | HPA scaling on a traffic spike (target 70% CPU) | Step | Traffic | Avg CPU vs Request (250m) | Replicas
Calm | 100 req/s | 100m (40%) | 2
Spike | 350 req/s | 210m (84% > 70%) | 2 → scaling
Stabilized | 350 req/s | 115m (46%) | 4
Cooldown | 100 req/s | 60m (24%) | 4 → 2
`)
