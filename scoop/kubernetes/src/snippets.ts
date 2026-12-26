import type { CodeSnippet } from '@scoops/core/code-examples'

export const k8sSnippets: Record<string, readonly CodeSnippet[]> = {
  'k8s-architecture': [
    {
      label: 'shell · Inspect cluster nodes & control plane',
      code: `kubectl cluster-info
kubectl get nodes -o wide
kubectl get pods -n kube-system
kubectl describe node <node-name>`,
    },
  ],
  'pods-labels-selectors': [
    {
      label: 'pod.yaml',
      code: `apiVersion: v1
kind: Pod
metadata:
  name: api-pod
  labels:
    app: api
    env: prod
spec:
  containers:
    - name: api
      image: my-api:1.0.0
      ports:
        - containerPort: 3000`,
    },
    {
      label: 'shell · Query by label selector',
      code: `kubectl apply -f pod.yaml
kubectl get pods -l app=api,env=prod
kubectl logs -f api-pod
kubectl exec -it api-pod -- sh`,
    },
  ],
  'deployments-rollouts': [
    {
      label: 'deployment.yaml',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-deploy
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: my-api:2.0.0
          ports:
            - containerPort: 3000`,
    },
    {
      label: 'shell · Rollout & rollback',
      code: `kubectl apply -f deployment.yaml
kubectl rollout status deployment/api-deploy
kubectl rollout history deployment/api-deploy
kubectl rollout undo deployment/api-deploy
kubectl scale deployment/api-deploy --replicas=5`,
    },
  ],
  'probes-rollbacks': [
    {
      label: 'probes.yaml (container spec snippet)',
      code: `startupProbe:
  httpGet: { path: /healthz, port: 3000 }
  failureThreshold: 12
  periodSeconds: 5
readinessProbe:
  httpGet: { path: /ready, port: 3000 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /healthz, port: 3000 }
  periodSeconds: 10`,
    },
  ],
  'services-ingress': [
    {
      label: 'service.yaml (ClusterIP)',
      code: `apiVersion: v1
kind: Service
metadata:
  name: api-svc
spec:
  type: ClusterIP   # or NodePort / LoadBalancer
  selector:
    app: api
  ports:
    - port: 80           # callers dial api-svc:80
      targetPort: 3000   # container listens on 3000`,
    },
    {
      label: 'shell · Verify Service endpoints',
      code: `kubectl get svc api-svc
kubectl get endpointslices -l kubernetes.io/service-name=api-svc
kubectl port-forward svc/api-svc 8080:80`,
    },
  ],
  'ingress-routing': [
    {
      label: 'ingress.yaml',
      code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop-ingress
spec:
  ingressClassName: nginx
  rules:
    - host: shop.test
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api-svc
                port: { number: 80 }`,
    },
  ],
  'configmaps-secrets': [
    {
      label: 'configmap-secret.yaml',
      code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
data:
  LOG_LEVEL: "info"
  API_BASE_URL: "https://shop.test"
---
apiVersion: v1
kind: Secret
metadata:
  name: api-secret
type: Opaque
stringData:
  DATABASE_URL: "postgres://user:pass@db:5432/app"`,
    },
    {
      label: 'shell · Create & inspect',
      code: `kubectl create configmap api-config --from-literal=LOG_LEVEL=info
kubectl get secret api-secret -o yaml   # base64 encoded — NOT encrypted!`,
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
  name: api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-deploy
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`,
    },
    {
      label: 'shell · Watch autoscaling live',
      code: `kubectl get hpa api-hpa -w
kubectl top pods`,
    },
  ],
}
