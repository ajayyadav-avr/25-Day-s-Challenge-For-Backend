Create express server
Create docker image : docker build . -t <img-name>
Run : docker run -p 3000:3000 <img-name>

Docker images are read-only, so editing server.js means rebuild the image (reusing cached layers) and recreate the container.

# 1. Rebuild the image (Docker reuses cached layers for unchanged steps)
docker build . -t <img-name>

# 2. Stop and remove the old container still running the previous image
docker rm -f <my-container>

# 3. Start a new container from the updated image
docker run -p 3000:3000 <img-name>

NOW START DEPLOYMENT :

Create a folder K8s

Create a file (eg : core-deployment.yml)
Deployment_simple :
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
containers: - name: core
image: core_img
imagePullPolicy: Always
ports: - containerPort: 3000
resources:
limits:
memory: "128Mi"
cpu: "500m"
requests:
memory: "64Mi"
cpu: "250m"

Now to main Folder & Run This Command :

kubectl apply -f ./k8s/core-deployment.yml

Check how many pods u have : kubectl get pods

Check how to delete pods :
kubectl delete pod <pods-name> (it will take some time to delete & add a new pod.)

Check how to delete a pods instantly(on the spot) :  
kubectl delete pod<pods-name> --grace-period=0 --force (it will add instantly(on the spot) a new pod.)

NOW CREATE SERVER
Inside k8s folder

Create a file (eg : core-service.yml)
Service_complete :
apiVersion: v1
kind: Service
metadata:
name: core-service
spec:
selector:
app: core
type: ClusterIP
ports: - name: core-port
port: 80
targetPort: 3000

Now to main Folder & Run This Command :

kubectl apply -f ./k8s/core-service.yml

NOW INSTALL NGINX INGRESS CONTROLLER

kubectl apply -f \
 https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.12.1/deploy/static/provider/cloud/deploy.yaml

Now add igress rules
Inside k8s folder

Create a file (eg : ingress.yml)
kubernetes_Ingress
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
name: skaffold-ingress
labels:
app.kubernetes.io/name: skaffold-ingress
spec:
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

Now to main Folder & Run This Command :

kubectl apply -f ./k8s/ingress.yml (If you do any changes in your YML file, you have to run this thing again.)

Now how to check it? Open your browser and enter (localhost)

Now when u enter this command : kubectl top pods (it shows u error: Metrics API not available.)

Install Metrics Server (required for HPA)

# Option A: Official manifest with kubelet insecure TLS patch (recommended for Docker Desktop)

kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Docker Desktop uses a self-signed cert — patch metrics-server to skip TLS verify:

kubectl patch deployment metrics-server -n kube-system \
 --type=json \
 -p='[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'

# Wait for it to be ready (~30 seconds)

kubectl rollout status deployment/metrics-server -n kube-system

# Verify it works — you should see CPU and Memory columns

kubectl top nodes
kubectl top pods

Now search : watch cli macos
Watch -n 2 kubectl top pods (it will refresh the pods every 2 sec)

Now search : hey cli -->(brew install hey) --> (hey -h)
(Now the hey will be do like he will send a few numbers of traffic in our API)

Open three terminal

Watch -n 2 kubectl top pods

kubectl logs deployment/core-deployment --tail=100 -f

hey -z 2m -c 200 http://localhost/

Now we have to Autoscale (CPU(cores))
Create HPA via command

1.  kubectl autoscale deployment core-deployment \
     --min=3 \
     --max=10 \
     --cpu-percent=50

2.  kubectl logs deployment/core-deployment --tail=100 -f —> (u can seen u logs)

3.  hey -z 2m -c 200 http://localhost/

NOTES: if u update something in server.js (image). so u have to rebuild the image : (docker build . -t product_img).
and now u have rollout deployment u cannot rebuiid.
How : kubectl rollout restart deployment/notification-deployment
