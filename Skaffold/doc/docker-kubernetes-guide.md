# Docker, Kubernetes, NGINX Ingress, HPA & Skaffold Guide

A complete, step-by-step guide covering everything built in this repository—from containerizing Express microservices with Docker, deploying them to Kubernetes, routing traffic with NGINX Ingress, autoscaling with HPA, and automating live-reload development with **Skaffold**.

Includes **troubleshooting tips** at every stage so you can quickly recover if you get stuck.

---

## Table of Contents

1. [Project Architecture & Folder Structure](#1-project-architecture--folder-structure)
2. [Prerequisites](#2-prerequisites)
3. [Part 1: Docker Basics (Build, Run & Rebuild)](#3-part-1-docker-basics-build-run--rebuild)
4. [Part 2: Kubernetes Deployments & Services](#4-part-2-kubernetes-deployments--services)
5. [Part 3: NGINX Ingress Controller & Routing](#5-part-3-nginx-ingress-controller--routing)
6. [Part 4: Metrics Server, Load Testing & Autoscaling (HPA)](#6-part-4-metrics-server-load-testing--autoscaling-hpa)
7. [Part 5: Automated Development with Skaffold](#7-part-5-automated-development-with-skaffold)
8. [Troubleshooting & Common Errors](#8-troubleshooting--common-errors)
9. [Quick Command Cheatsheet](#9-quick-command-cheatsheet)

---

## 1. Project Architecture & Folder Structure

This project runs two Node.js (Express) microservices inside Kubernetes:

- **`core` service** (port `3000`): Exposes `GET /`, runs a CPU-intensive loop (`0` to `999,999`), and returns `hello from updated core! sum is 499999500000`.
- **`notification` service** (port `4000`): Exposes `GET /api/notification`, calls the `core` service internally over Kubernetes DNS (`http://core-service/`), and returns `Notification service says: ...`.

```text
Skaffold/
├── core/
│   ├── src/index.js          # Express server on port 3000
│   ├── dockerfile            # Node 20 Alpine image running nodemon
│   ├── nodemon.json          # Enables legacyWatch for container file sync
│   ├── package.json
│   └── .dockerignore
├── notification/
│   ├── src/index.js          # Express server on port 4000 (calls http://core-service/)
│   ├── dockerfile            # Node 20 Alpine image running nodemon
│   ├── nodemon.json
│   ├── package.json
│   └── .dockerignore
├── k8s/
│   ├── core-deployment.yml
│   ├── core-service.yml
│   ├── notification-deployment.yml
│   ├── notification-service.yml
│   └── ingress.yml
├── doc/
│   └── docker-kubernetes-guide.md
└── skaffold.yaml             # Automates build, deploy, port-forward & file sync
```

### Request Flow

```text
Browser / curl
   │
   ▼
NGINX Ingress (skaffold-ingress)
   ├── "/"                  ──▶ core-service:80         ──▶ core pod:3000
   └── "/api/notification"  ──▶ notification-service:80 ──▶ notification pod:4000
                                                                │
                                                                ▼ (internal cluster call)
                                                          http://core-service/
```

---

## 2. Prerequisites

Make sure the following are installed and running before starting:

1. **Docker Desktop** with **Kubernetes enabled** (`Settings` → `Kubernetes` → `Enable Kubernetes`).
2. **`kubectl`** (bundled with Docker Desktop). Verify with:
   ```bash
   kubectl get nodes
   ```
   > **Expected output:** Your `docker-desktop` / `desktop-control-plane` node should show status `Ready`.
3. **Skaffold** (for Part 5):
   ```bash
   brew install skaffold
   ```
4. **Load-testing & monitoring tools** (macOS, for Part 4):
   ```bash
   brew install watch hey
   ```

---

## 3. Part 1: Docker Basics (Build, Run & Rebuild)

Before deploying to Kubernetes, verify that each Express service builds and runs as a Docker container.

### Build and Run a Service

From inside `core/` (or `notification/`):

```bash
# Build the Docker image (note the lowercase `dockerfile` name)
docker build -f dockerfile . -t core_img

# Run the container and map port 3000
docker run --name core-container -p 3000:3000 core_img
```

Test it in your browser or terminal:

```bash
curl -i http://localhost:3000
```

### Updating Code in Standalone Docker

Docker images are **read-only**. If you edit `src/index.js` without Skaffold, you must rebuild the image and recreate the container:

```bash
# 1. Rebuild the image (Docker reuses cached layers for unchanged steps)
docker build -f dockerfile . -t core_img

# 2. Stop and remove the old container still running the previous image
docker rm -f core-container

# 3. Start a new container from the updated image
docker run --name core-container -p 3000:3000 core_img
```

---

## 4. Part 2: Kubernetes Deployments & Services

All Kubernetes manifests live in the `k8s/` folder. Run all `kubectl` commands from the **root project folder** (`Skaffold/`).

### 4.1 Deployments

A **Deployment** manages Pod replicas, resource limits, and rolling updates.

Example: `k8s/core-deployment.yml`

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: core-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: core
  template:
    metadata:
      labels:
        app: core
    spec:
      containers:
        - name: core
          image: core_img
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

> **Note:** `k8s/notification-deployment.yml` follows the exact same structure using `app: notification`, `image: notification_img`, and `containerPort: 4000`.

Apply the deployments:

```bash
kubectl apply -f ./k8s/core-deployment.yml
kubectl apply -f ./k8s/notification-deployment.yml
```

Check your running pods:

```bash
kubectl get pods
```

#### Useful Pod Management Commands

- **Delete a pod gracefully** (Kubernetes automatically creates a replacement):
  ```bash
  kubectl delete pod <pod-name>
  ```
- **Delete a pod immediately (force)**:
  ```bash
  kubectl delete pod <pod-name> --grace-period=0 --force
  ```
- **Restart a deployment after rebuilding a local image manually**:
  ```bash
  docker build -f notification/dockerfile notification -t notification_img
  kubectl rollout restart deployment/notification-deployment
  ```

### 4.2 Services

A **Service** (`ClusterIP`) gives Pods a stable internal DNS name and load-balances traffic across replicas.

Example: `k8s/core-service.yml`

```yaml
apiVersion: v1
kind: Service
metadata:
  name: core-service
spec:
  selector:
    app: core
  type: ClusterIP
  ports:
    - name: core-port
      port: 80
      targetPort: 3000
```

`k8s/notification-service.yml` exposes `port: 80` → `targetPort: 4000` with `selector: app: notification`.

Apply both services:

```bash
kubectl apply -f ./k8s/core-service.yml
kubectl apply -f ./k8s/notification-service.yml
```

Verify:

```bash
kubectl get svc
```

---

## 5. Part 3: NGINX Ingress Controller & Routing

An **Ingress** exposes HTTP routes from outside the cluster to your internal `ClusterIP` services.

### 5.1 Install the NGINX Ingress Controller

```bash
kubectl apply -f \
  https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.12.1/deploy/static/provider/cloud/deploy.yaml
```

Wait until the controller pod is `Running`:

```bash
kubectl get pods -n ingress-nginx
```

### 5.2 Apply Ingress Rules

`k8s/ingress.yml` routes `/` to `core-service` and `/api/notification` to `notification-service`:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: skaffold-ingress
  labels:
    app.kubernetes.io/name: skaffold-ingress
spec:
  ingressClassName: nginx
  rules:
    - http:
        paths:
          - pathType: Prefix
            path: "/"
            backend:
              service:
                name: core-service
                port:
                  number: 80
          - pathType: Prefix
            path: "/api/notification"
            backend:
              service:
                name: notification-service
                port:
                  number: 80
```

Apply the Ingress (re-run this whenever you edit `k8s/ingress.yml`):

```bash
kubectl apply -f ./k8s/ingress.yml
```

### 5.3 Verify and Test Ingress Routing

Check the Ingress status:

```bash
kubectl get ingress
```

Example output:

```text
NAME               CLASS   HOSTS   ADDRESS      PORTS
skaffold-ingress   nginx   *       172.18.0.5   80
```

| Field | Meaning |
| --- | --- |
| `skaffold-ingress` | Name of your Ingress resource |
| `nginx` | Ingress class (`ingressClassName: nginx`) |
| `*` | Accepts requests for any host |
| `172.18.0.5` | Assigned Ingress IP address (may vary) |
| `80` | HTTP port |

Inspect the routing table to make sure both paths point to the right services:

```bash
kubectl describe ingress skaffold-ingress
```

#### Option A: Test via `localhost` or Ingress IP

```bash
curl -i http://localhost/
curl -i http://localhost/api/notification
```

Or using the Ingress `ADDRESS` (with timeouts so it doesn't hang if Docker Desktop's network blocks direct cluster IPs):

```bash
curl -v --connect-timeout 5 --max-time 10 http://172.18.0.5/
curl -v --connect-timeout 5 --max-time 10 http://172.18.0.5/api/notification
```

#### Option B: Reliable macOS Port-Forwarding (Recommended if `localhost` or `172.18.0.5` times out)

On macOS Docker Desktop, direct LoadBalancer IPs like `172.18.0.5` are often unreachable from the host. Use `kubectl port-forward` instead:

- **Terminal 1** (keep running):
  ```bash
  kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80
  ```
  You should see:
  ```text
  Forwarding from 127.0.0.1:8080 -> 80
  Forwarding from [::1]:8080 -> 80
  ```

- **Terminal 2**:
  ```bash
  curl -i http://localhost:8080/
  curl -i http://localhost:8080/api/notification
  ```

Expected output for `/api/notification`:

```text
Notification service says: hello from updated core! sum is 499999500000
```

---

## 6. Part 4: Metrics Server, Load Testing & Autoscaling (HPA)

### 6.1 Install Metrics Server

If you run `kubectl top pods` right now, you will see:

```text
error: Metrics API not available
```

Install the Metrics Server and patch it for Docker Desktop's self-signed kubelet certificate:

```bash
# 1. Install official Metrics Server manifest
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# 2. Patch for Docker Desktop (skip kubelet TLS verification)
kubectl patch deployment metrics-server -n kube-system \
  --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'

# 3. Wait for Metrics Server to become ready (~30 seconds)
kubectl rollout status deployment/metrics-server -n kube-system
```

Verify CPU and memory metrics are working:

```bash
kubectl top nodes
kubectl top pods
```

### 6.2 Create a Horizontal Pod Autoscaler (HPA)

Autoscale `core-deployment` between 3 and 10 pods when average CPU exceeds 50%:

```bash
kubectl autoscale deployment core-deployment \
  --min=3 \
  --max=10 \
  --cpu-percent=50
```

Check HPA status:

```bash
kubectl get hpa
```

### 6.3 Simulate Traffic & Watch Scaling Live

Open **three terminals**:

- **Terminal 1** — Watch pod CPU/memory every 2 seconds:
  ```bash
  watch -n 2 kubectl top pods
  ```
- **Terminal 2** — Stream live logs from `core-deployment`:
  ```bash
  kubectl logs deployment/core-deployment --tail=100 -f
  ```
- **Terminal 3** — Send load with `hey` (200 concurrent connections for 2 minutes):
  ```bash
  hey -z 2m -c 200 http://localhost/
  # Or if using port-forward on 8080:
  # hey -z 2m -c 200 http://localhost:8080/
  ```

You will see CPU usage rise in Terminal 1 and Kubernetes spin up additional `core-deployment` pods up to `--max=10`. Once traffic stops, Kubernetes scales back down to `--min=3` after the cooldown window.

---

## 7. Part 5: Automated Development with Skaffold

Instead of manually running `docker build`, `kubectl apply`, and `kubectl port-forward` on every change, **`skaffold.yaml`** automates the entire loop.

### 7.1 How `skaffold.yaml` Is Configured

- **`build.local.push: false`**: Uses local Docker images without pushing to a remote registry.
- **`artifacts`**: Builds `core_img` from `./core` and `notification_img` from `./notification` using each folder's `dockerfile`.
- **`sync.manual`**: Copies changed `src/**/*.js` and `src/**/*.json` files directly into `/app` inside running containers—no image rebuild needed.
  > **Important:** `src` paths in `sync.manual` are relative to the artifact `context` (`./core` or `./notification`), so use `'src/**/*.js'`, **not** `'core/src/**/*.js'`.
- **`manifests.rawYaml`**: Applies all 5 YAML files in `k8s/`.
- **`portForward`**: Automatically forwards `core-service:80` → `localhost:3000` and `notification-service:80` → `localhost:4000`.

### 7.2 Pre-Flight Checks

Before starting Skaffold, verify image names and cluster health:

```bash
# Confirm deployment image names match skaffold.yaml
grep -n "image:" k8s/core-deployment.yml k8s/notification-deployment.yml
# Expected:
# k8s/core-deployment.yml:17:          image: core_img
# k8s/notification-deployment.yml:17:          image: notification_img

# Confirm Kubernetes node is Ready and system pods are healthy
kubectl get nodes
kubectl get pods -A
```

### 7.3 Start `skaffold dev`

Run from the root `Skaffold/` folder and keep this terminal open:

```bash
skaffold dev
```

In another terminal, test both forwarded services:

```bash
curl -i http://localhost:3000
curl -i http://localhost:4000/api/notification
```

### 7.4 Verify Live File Sync (Hot Reload)

1. Keep `skaffold dev` running.
2. Open `core/src/index.js` and change the response text (for example, from `hello world!` to `hello from updated core!`).
3. Save the file.
4. Watch the `skaffold dev` terminal:
   - **Skaffold** detects the file change and copies it into the running container without rebuilding the image:
     ```text
     Syncing 1 files for core_img:...
     Watching for changes...
     ```
   - **Nodemon** inside the container detects the change (via `legacyWatch: true` in `nodemon.json`) and restarts Node.js:
     ```text
     [nodemon] restarting due to changes...
     [nodemon] starting `node src/index.js`
     ```
5. Verify the updated response immediately:
   ```bash
   curl http://localhost:3000
   curl http://localhost:4000/api/notification
   ```

### 7.5 Adding New npm Dependencies

Because `sync.manual` only syncs `src/**/*.js` and `src/**/*.json`, installing a new npm package requires an image rebuild:

```bash
cd core
npm install cors
```

What happens automatically while `skaffold dev` is running:
1. `package.json` and `package-lock.json` are updated.
2. Skaffold detects changes in the build context outside `sync.manual`.
3. Skaffold rebuilds `core_img` with the new `node_modules` and redeploys the pod.

---

## 8. Troubleshooting & Common Errors

### Error: `Metrics API not available` when running `kubectl top pods`
- **Cause:** Metrics Server is not installed or cannot verify Docker Desktop's self-signed kubelet TLS certificate.
- **Fix:** Follow [Section 6.1](#61-install-metrics-server) to install Metrics Server and apply the `--kubelet-insecure-tls` patch, then wait ~30 seconds.

### Error: `ErrImagePull` or `ImagePullBackOff` on `core_img` / `notification_img`
- **Cause:** The deployment has `imagePullPolicy: Always`, so Kubernetes tries to pull `core_img` from Docker Hub when deployed manually without Skaffold.
- **Fix:**
  - Either run via `skaffold dev` (recommended, since Skaffold injects the local image tag and handles `push: false`), **or**
  - Build the image locally (`docker build -f core/dockerfile core -t core_img`) and temporarily set `imagePullPolicy: IfNotPresent` in the deployment YAML when applying manually.

### Issue: `curl http://172.18.0.5/` hangs or times out on macOS
- **Cause:** Docker Desktop on macOS runs Kubernetes inside a Linux VM, so internal LoadBalancer/cluster IPs like `172.18.0.5` are not always directly routable from macOS.
- **Fix:** Use `kubectl port-forward` on the NGINX Ingress controller (see [Option B in Section 5.3](#option-b-reliable-macos-port-forwarding-recommended-if-localhost-or-1721805-times-out)):
  ```bash
  kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80
  ```
  Then access `http://localhost:8080/` and `http://localhost:8080/api/notification`.

### Issue: Ingress returns `404 Not Found` or `503 Service Temporarily Unavailable`
- **Check 1:** Verify `ingressClassName: nginx` is set in `k8s/ingress.yml`.
- **Check 2:** Verify the Ingress controller pod is running:
  ```bash
  kubectl get pods -n ingress-nginx
  kubectl get svc -n ingress-nginx
  ```
- **Check 3:** Inspect the Ingress rules and backend endpoints:
  ```bash
  kubectl describe ingress skaffold-ingress
  kubectl get endpoints
  ```
  If `ENDPOINTS` for `core-service` or `notification-service` is `<none>`, check that the Service `selector` (`app: core` / `app: notification`) matches the Deployment's `template.metadata.labels`.

### Issue: Skaffold says `Watching for changes...` but editing `src/index.js` does not sync or restart Nodemon
- **Check 1:** Make sure `sync.manual` paths in `skaffold.yaml` are relative to `context` (`src/**/*.js`, not `core/src/**/*.js`).
- **Check 2:** Ensure `nodemon.json` has `"legacyWatch": true` so Nodemon polls for file changes inside Alpine Linux containers.
- **Check 3:** Check pod logs to see if Nodemon crashed due to a syntax error:
  ```bash
  kubectl logs deployment/core-deployment --tail=50
  ```

### Issue: `notification` returns `500` or connection error when calling `core`
- **Cause:** `notification/src/index.js` calls `http://core-service/`. If `core-service` is not deployed or `core` pods are not ready, Axios will fail.
- **Fix:** Check `kubectl get pods` and `kubectl get svc` to ensure `core-service` exists on port `80` and `core-deployment` pods are `Running`.

---

## 9. Quick Command Cheatsheet

```bash
# Cluster & Pods
kubectl get nodes
kubectl get pods -A
kubectl get pods
kubectl describe pod <pod-name>
kubectl logs deployment/core-deployment --tail=100 -f
kubectl exec -it <pod-name> -- sh

# Services & Ingress
kubectl get svc
kubectl get ingress
kubectl describe ingress skaffold-ingress
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80

# Metrics & Autoscaling
kubectl top nodes
kubectl top pods
watch -n 2 kubectl top pods
kubectl get hpa

# Skaffold
skaffold dev
skaffold delete   # Clean up all resources deployed by Skaffold
```
