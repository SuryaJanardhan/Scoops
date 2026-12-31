import type { CodeSnippet } from '@scoops/core/code-examples'

export const k8sSnippets: Record<string, readonly CodeSnippet[]> = {
  'k8s-architecture': [
    {
      label: 'shell · Inspect cluster nodes & control plane',
      code: `kubectl cluster-info
# Expected output:
# Kubernetes control plane is running at https://127.0.0.1:6443
# CoreDNS is running at https://127.0.0.1:6443/api/v1/namespaces/kube-system/services/kube-dns:dns/proxy

kubectl get nodes -o wide
# Expected output:
# NAME       STATUS   ROLES           AGE   INTERNAL-IP
# node-1     Ready    control-plane   14d   10.0.0.10
# node-2     Ready    <none>          14d   10.0.0.11

kubectl get pods -n kube-system
# Shows etcd, kube-apiserver, kube-controller-manager, kube-scheduler, CoreDNS`,
    },
  ],
  'pods-labels-selectors': [
    {
      label: 'reg-pod.yaml',
      code: `apiVersion: v1
kind: Pod
metadata:
  name: reg-pod-1
  labels:
    app: club-reg
    env: prod
spec:
  containers:
    - name: club-reg
      image: club-reg:1.0
      ports:
        - containerPort: 3000`,
    },
    {
      label: 'shell · Query by label selector',
      code: `kubectl apply -f reg-pod.yaml
# pod/reg-pod-1 created

kubectl get pods -l app=club-reg,env=prod -o wide
# Expected output (notice the ephemeral Pod IP):
# NAME        READY   STATUS    RESTARTS   IP
# reg-pod-1   1/1     Running   0          10.244.2.19

kubectl logs -f reg-pod-1`,
    },
  ],
  'deployments-rollouts': [
    {
      label: 'reg-deploy.yaml',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: reg-deploy
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: club-reg
  template:
    metadata:
      labels:
        app: club-reg
    spec:
      containers:
        - name: club-reg
          image: club-reg:2.0
          ports:
            - containerPort: 3000`,
    },
    {
      label: 'shell · Rollout status, stalled check & rollback',
      code: `kubectl apply -f reg-deploy.yaml
# deployment.apps/reg-deploy configured

kubectl rollout status deployment/reg-deploy
# Healthy rollout output:
# Waiting for deployment "reg-deploy" rollout to finish: 1 out of 3 new replicas have been updated...
# deployment "reg-deploy" successfully rolled out

# If reg-v2-a fails readiness, rollout stalls here instead:
# Waiting for deployment "reg-deploy" rollout to finish: 1 old replicas are pending termination...
# (Check pod status: STATUS=Running, READY=0/1)

kubectl rollout undo deployment/reg-deploy
# deployment.apps/reg-deploy rolled back`,
    },
  ],
  'probes-rollbacks': [
    {
      label: 'probes.yaml (container spec snippet)',
      code: `startupProbe:
  httpGet: { path: /healthz, port: 3000 }
  failureThreshold: 12   # up to 60s total boot time
  periodSeconds: 5
readinessProbe:
  httpGet: { path: /ready, port: 3000 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /healthz, port: 3000 }
  periodSeconds: 10`,
    },
    {
      label: 'shell · Distinguish Running vs Ready on failure',
      code: `kubectl get pods -l app=club-reg
# Expected output when readinessProbe returns 500 on reg-v2-a:
# NAME        READY   STATUS    RESTARTS   AGE
# reg-v1-a    1/1     Running   0          2d
# reg-v1-b    1/1     Running   0          2d
# reg-v1-c    1/1     Running   0          2d
# reg-v2-a    0/1     Running   0          4m
# Notice: RESTARTS stays 0 because readiness failed, not liveness.`,
    },
  ],
  'services-ingress': [
    {
      label: 'reg-service.yaml (ClusterIP)',
      code: `apiVersion: v1
kind: Service
metadata:
  name: reg-svc
spec:
  type: ClusterIP   # or NodePort / LoadBalancer
  selector:
    app: club-reg
  ports:
    - port: 80           # callers dial reg-svc:80
      targetPort: 3000   # container listens on 3000`,
    },
    {
      label: 'shell · Verify Service & Ready endpoints',
      code: `kubectl get svc reg-svc
# Expected output:
# NAME      TYPE        CLUSTER-IP   EXTERNAL-IP   PORT(S)
# reg-svc   ClusterIP   10.96.4.12   <none>        80/TCP

kubectl get endpointslices -l kubernetes.io/service-name=reg-svc
# Expected output (only Ready Pods appear here):
# NAME            ADDRESSTYPE   PORTS   ENDPOINTS
# reg-svc-7x2k9   IPv4          3000    10.244.1.12,10.244.2.41,10.244.3.7`,
    },
  ],
  'ingress-routing': [
    {
      label: 'club-ingress.yaml',
      code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: club-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: club.campus.test
      http:
        paths:
          - path: /register
            pathType: Prefix
            backend:
              service:
                name: reg-svc
                port: { number: 80 }
          - path: /admin
            pathType: Prefix
            backend:
              service:
                name: admin-svc
                port: { number: 8080 }`,
    },
    {
      label: 'shell · Confirm Ingress address & routing rules',
      code: `kubectl get ingress club-ingress
# Expected output (empty ADDRESS means no Ingress controller is watching):
# NAME           CLASS   HOSTS              ADDRESS         PORTS
# club-ingress   nginx   club.campus.test   203.0.113.10    80, 443`,
    },
  ],
  'configmaps-secrets': [
    {
      label: 'reg-config-secret.yaml',
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: reg-config
data:
  LOG_LEVEL: "info"
  CAMPUS_URL: "https://club.campus.test"
---
apiVersion: v1
kind: Secret
metadata:
  name: reg-secret
type: Opaque
stringData:
  DATABASE_URL: "postgres://club:changeme@db:5432/registrations"`,
    },
    {
      label: 'shell · Create & inspect (base64 is NOT encryption)',
      code: `kubectl create configmap reg-config --from-literal=LOG_LEVEL=info
# configmap/reg-config created

kubectl get secret reg-secret -o jsonpath='{.data.DATABASE_URL}'
# Output is base64 text, easily decoded with | base64 -d (not encrypted!)`,
    },
  ],
  'requests-limits-hpa': [
    {
      label: 'resources-and-hpa.yaml',
      code: `resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    cpu: "1000m"
    memory: "512Mi"
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: reg-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: reg-deploy
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`,
    },
    {
      label: 'shell · Watch autoscaling math live',
      code: `kubectl get hpa reg-hpa -w
# Expected output during the 300 req/s spike (210m / 250m = 84%):
# NAME      REFERENCE               TARGETS   MINPODS   MAXPODS   REPLICAS
# reg-hpa   Deployment/reg-deploy   84%/70%   3         8         3
# reg-hpa   Deployment/reg-deploy   63%/70%   3         8         4

kubectl top pods -l app=club-reg
# Shows live CPU (m) and memory (Mi) per Pod`,
    },
  ],
}
