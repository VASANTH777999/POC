#!/bin/bash

# ===== Configuration =====
BACKEND_IMAGE="documentor_ai_backend"
BACKEND_CONTAINER="documentor_ai_backend"
BACKEND_PATH="./backend"

UI_IMAGE="documentor_ai_ui"
UI_CONTAINER="documentor_ai_ui"
UI_PATH="./documentor-ai"

# Optional: Ports (adjust as needed)
BACKEND_PORT=8000
UI_PORT=3001

echo "=== Stopping containers if running ==="
docker stop $BACKEND_CONTAINER 2>/dev/null
docker stop $UI_CONTAINER 2>/dev/null

echo "=== Removing old containers ==="
docker rm $BACKEND_CONTAINER 2>/dev/null
docker rm $UI_CONTAINER 2>/dev/null

echo "=== Removing old images ==="
docker rmi $BACKEND_IMAGE 2>/dev/null
docker rmi $UI_IMAGE 2>/dev/null

echo "=== Building backend image ==="
docker build -t $BACKEND_IMAGE $BACKEND_PATH

echo "=== Building UI image ==="
docker build -t $UI_IMAGE $UI_PATH

echo "=== Running backend container ==="
docker run -d --name $BACKEND_CONTAINER -p $BACKEND_PORT:$BACKEND_PORT $BACKEND_IMAGE

echo "=== Running UI container ==="
docker run -d --name $UI_CONTAINER -p $UI_PORT:$UI_PORT $UI_IMAGE

echo "=== Deployment complete! ==="
