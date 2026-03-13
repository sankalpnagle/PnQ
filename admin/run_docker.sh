#!/bin/bash

echo "========================================"
echo "AdminHub Frontend - Run Docker Container"
echo "========================================"
echo

# Read version from file
if [ ! -f version.txt ]; then
    echo "Creating version.txt with initial version 1.0.0"
    echo "1.0.0" > version.txt
fi

IMAGE_TAG=$(cat version.txt)
IMAGE_NAME="adminfrontend"
FULL_IMAGE_NAME="${IMAGE_NAME}:${IMAGE_TAG}"

# Docker Hub settings
DOCKERHUB_USERNAME="kumarpnq"
DOCKERHUB_REPO="${DOCKERHUB_USERNAME}/adminfrontend"

echo "Current version: ${IMAGE_TAG}"
echo

# Stop and remove existing containers
echo "Stopping existing containers..."
docker stop adminfrontend 2>/dev/null
docker rm adminfrontend 2>/dev/null

# Check for any container using port 3000
echo "Checking for containers using port 3000..."
PORT_CONTAINERS=$(docker ps -q --filter "publish=3000" 2>/dev/null)
if [ ! -z "$PORT_CONTAINERS" ]; then
    echo "Found containers using port 3000: $PORT_CONTAINERS"
    echo "$PORT_CONTAINERS" | xargs docker stop 2>/dev/null
    echo "$PORT_CONTAINERS" | xargs docker rm 2>/dev/null
    echo "Stopped and removed containers using port 3000"
fi

echo
echo "========================================"
echo "Step 1: Pulling Latest Image"
echo "========================================"
echo

echo "Pulling latest image from Docker Hub..."
docker pull ${DOCKERHUB_REPO}:${IMAGE_TAG}
if [ $? -ne 0 ]; then
    echo "❌ Failed to pull image!"
    echo "Please check if the image exists and you have access."
    exit 1
fi

echo "✅ Image pulled successfully!"
echo

echo "========================================"
echo "Step 2: Running Container"
echo "========================================"
echo

echo "Starting container with the following configuration:"
echo "  - Image: ${DOCKERHUB_REPO}:${IMAGE_TAG}"
echo "  - Container Name: adminfrontend"
echo "  - Port: 3000:3000"
echo "  - Environment: .env"
echo

# Run the container
docker run -d \
    --name adminfrontend \
    --restart unless-stopped \
    -p 3000:3000 \
    --env-file .env \
    ${DOCKERHUB_REPO}:${IMAGE_TAG}

if [ $? -ne 0 ]; then
    echo "❌ Failed to start container!"
    echo "Please check the error messages above."
    exit 1
fi

echo
echo "✅ Container started successfully!"
echo

echo "========================================"
echo "Container Status"
echo "========================================"
echo

docker ps --filter "name=adminfrontend"

echo
echo "========================================"
echo "✅ AdminHub Frontend is now running!"
echo "========================================"
echo
echo "Access the frontend at: http://localhost:3000"
echo
echo "To view logs: docker logs adminfrontend"
echo "To stop: docker stop adminfrontend"
echo "To restart: docker restart adminfrontend"
echo
