# Docker + Kubernetes (Docker Desktop) — Step-by-Step Guide

This guide builds two Node/Express services (`main-server`, `product`), containerizes them with Docker, and deploys them to Kubernetes with Deployments, Services, Ingress, Metrics Server, and HPA.

## Prerequisites
- Docker Desktop installed
- Docker Desktop → Settings → Kubernetes → **Enable Kubernetes** → Apply (wait until ready)
- `kubectl` available (`kubectl version --client`)
- Node.js/npm (for local testing)
- Optional (load test): `brew install hey`
- Optional (watch): `brew install watch`

## Project Structure
```text
practice_BE/
├── backend/
│   ├── main-server/
│   │   ├── server.js
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .dockerignore
│   └── product/
│       ├── server.js
│       ├── package.json
│       ├── Dockerfile
│       └── .dockerignore
└── k8s/
    ├── deployment.yml
    ├── service.yml
    ├── deployment-product.yml
    ├── service-product.yml
    └── ingress.yml
```

---

## Part 1 — Main Server (Express)

### 1) Create `backend/main-server/server.js`
```js
import express from "express";
import morgan from "morgan";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  let sum = 0;
  for (let i = 0; i < 1000000; i++) {
    sum += i;
  }
  res.status(200).json({ message: "Sum total", sum });
});

app.listen(3000, () => {
  console.log("server is running on port 3000");
});
```

### 2) Create `backend/main-server/.dockerignore`
```text
node_modules
.env
```

### 3) Create `backend/main-server/Dockerfile`
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000
CMD ["node", "server.js"]
```

### 4) Build and run the image (from `backend/main-server`)
```bash
cd backend/main-server
docker build . -t express_img
docker run -p 3000:3000 express_img
```
Check: `http://localhost:3000/`

---

## Part 2 — Deploy Main Server to Kubernetes

### 5) Create `k8s/deployment.yml`
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: express-deployment
spec:
  replicas: 3
  selector:
    matchLabels:
      app: main-server
  template:
    metadata:
      labels:
        app: main-server
    spec:
      containers:
      - name: main-server
        image: express_img
        imagePullPolicy: Always
        ports:
        - containerPort: 3000
        resources:
          limits:
            memory: "128Mi"
            cpu: "500m"
          requests:
            memory: "64Mi"
            cpu: "250m"
```
> `imagePullPolicy: Always` works well with local Docker Desktop images.

Apply (from project root):
```bash
kubectl apply -f ./k8s/deployment.yml
kubectl get pods
```

Useful pod commands:
```bash
kubectl delete pod <pod-name>                  # deletes pod; Deployment recreates it
kubectl delete pod <pod-name> --grace-period=0 --force   # immediate delete (use sparingly)
```

### 6) Create `k8s/service.yml`
```yaml
apiVersion: v1
kind: Service
metadata:
  name: main-server-service
spec:
  selector:
    app: main-server
  type: ClusterIP
  ports:
  - name: main-server-port
    port: 80
    targetPort: 3000
```
```bash
kubectl apply -f k8s/service.yml
kubectl get svc
```
Service exposes port `80` inside the cluster and forwards to container port `3000`.

### 7) Install NGINX Ingress Controller (Docker Desktop)
```bash
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.12.1/deploy/static/provider/cloud/deploy.yaml
```

### 8) Create `k8s/ingress.yml` (main server only)
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: express-app
  labels:
    app.kubernetes.io/name: express-app
spec:
  ingressClassName: nginx
  rules:
  - http:
      paths:
      - pathType: Prefix
        path: /
        backend:
          service:
            name: main-server-service
            port:
              number: 80
```
```bash
kubectl apply -f k8s/ingress.yml
kubectl get ingress
```
Check: `http://localhost/`

---

## Part 3 — Metrics, Load Test, and Autoscaling (HPA)

### 9) Install Metrics Server
`kubectl top pods` requires Metrics Server.
```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system \
  --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl rollout status deployment/metrics-server -n kube-system
```

Verify:
```bash
kubectl top pods
Now search : watch cli macos (install) open the warp & run this command
watch -n 2 kubectl top pods
```

### 10) Load test with `hey`
```bash
Now search : hey cli  (install) open the warp & run this commands
kubectl logs deployments/express-deployment --tail=100 -f
hey -z 2m -c 200 http://localhost/
```

### 11) Create HPA (autoscale)
```bash
kubectl autoscale deployment express-deployment --min=3 --max=10 --cpu-percent=50
kubectl get hpa
```
Run load again and watch scaling:
```bash
hey -z 2m -c 200 http://localhost/
watch -n 2 kubectl get pods
```

---

## Part 4 — Product Service (second microservice)

### 12) Create `backend/product/server.js`
```js
import express from "express";
import morgan from "morgan";
import axios from "axios";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/api/product", async (req, res) => {
  const response = await axios.get("http://main-server-service/");
  res.send(response.data);
});

app.listen(8080, () => {
  console.log("server is running on port 8080");
});
```
> `http://main-server-service/` works because both services are in the same Kubernetes namespace (service DNS name).

### 13) Create `backend/product/.dockerignore` and `Dockerfile`
`.dockerignore`
```text
node_modules
.env
```

`Dockerfile`
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8080
CMD ["node", "server.js"]
```

### 14) Build product image (from `backend/product`)
```bash
cd backend/product
docker build . -t product_img
```

### 15) Create `k8s/deployment-product.yml`
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: product-deployment
spec:
  replicas: 3
  selector:
    matchLabels:
      app: product
  template:
    metadata:
      labels:
        app: product
    spec:
      containers:
      - name: product
        image: product_img
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 8080
        resources:
          limits:
            memory: "128Mi"
            cpu: "500m"
          requests:
            memory: "64Mi"
            cpu: "250m"
```
```bash
kubectl apply -f ./k8s/deployment-product.yml
kubectl get pods
```

### 16) Create `k8s/service-product.yml`
```yaml
apiVersion: v1
kind: Service
metadata:
  name: product-service
spec:
  selector:
    app: product
  type: ClusterIP
  ports:
  - name: product-service-port
    port: 80
    targetPort: 8080
```
```bash
kubectl apply -f k8s/service-product.yml
```

### 17) Update `k8s/ingress.yml` (route both services)
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: express-app
  labels:
    app.kubernetes.io/name: express-app
spec:
  ingressClassName: nginx
  rules:
  - http:
      paths:
      - pathType: Prefix
        path: /api/product
        backend:
          service:
            name: product-service
            port:
              number: 80
      - pathType: Prefix
        path: /
        backend:
          service:
            name: main-server-service
            port:
              number: 80
```
```bash
kubectl apply -f k8s/ingress.yml
```
Check:
- `http://localhost/` → main-server
- `http://localhost/api/product` → product (calls main-server internally)

**Important:** Put the more specific path (`/api/product`) before `/`. Since `/` is a Prefix catch-all, placing it first can route `/api/product` to the wrong service.

---

## Part 5 — Adding Another Service (e.g., orders)
1. Create `backend/orders` (app + Dockerfile + .dockerignore), expose its port.
2. Build image: `docker build . -t orders_img` (from `backend/orders`).
3. Add `k8s/deployment-orders.yml` and `k8s/service-orders.yml`.
4. Add a new path in `k8s/ingress.yml`:
   - `path: /api/orders` → `orders-service:80`
   - Keep it **above** `/` (order among `/api/*` paths is fine).
5. Apply changed manifests: `kubectl apply -f k8s/`

---

## Part 6 — When to Rebuild / Reapply

| What changed | What to do |
|---|---|
| Only `k8s/*.yml` | `kubectl apply -f k8s/<file>.yml` (no image build) |
| App code or Dockerfile | Rebuild image, then restart rollout |

After rebuilding a local image with the same tag:
```bash
# example: product
cd backend/product
docker build . -t product_img
kubectl rollout restart deployment/product-deployment
kubectl rollout status deployment/product-deployment
```

If pods don’t pick up the new local image, ensure `imagePullPolicy: IfNotPresent` and the image name/tag matches the Deployment.

## Quick Troubleshooting
- `Cannot GET /api/product` → ingress path/order/target service wrong; check `kubectl describe ingress express-app`.
- `ImagePullBackOff` → image name not available to cluster or wrong pull policy/tag.
- `kubectl top pods` fails → Metrics Server not installed/ready.
- Check logs: `kubectl logs deployment/product-deployment --tail=100 -f`
- Check routing: `kubectl get ingress,svc,endpoints`
