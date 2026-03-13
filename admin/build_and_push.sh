#!/bin/bash

echo "========================================"
echo "AdminHub Frontend - Build and Push Docker"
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

# Ask if user wants to increment version first
read -p "Increment version? (y/n): " increment
if [ "$increment" = "y" ]; then
    echo
    read -p "Enter new version (current: ${IMAGE_TAG}): " NEW_VERSION
    echo "${NEW_VERSION}" > version.txt
    IMAGE_TAG="${NEW_VERSION}"
    FULL_IMAGE_NAME="${IMAGE_NAME}:${IMAGE_TAG}"
    echo "New version: ${IMAGE_TAG}"
    echo
else
    echo "Using current version: ${IMAGE_TAG}"
    echo
fi

echo "========================================"
echo "Step 1: Building Docker Image"
echo "========================================"
echo

# Stop and remove existing container
echo "Stopping existing container..."
docker stop adminfrontend 2>/dev/null
docker rm adminfrontend 2>/dev/null

# Remove existing image
echo "Removing existing image..."
docker rmi ${FULL_IMAGE_NAME} 2>/dev/null

echo "Building Docker image: ${FULL_IMAGE_NAME}"
echo "This may take a few minutes..."
echo

# Build the Docker image
docker build -t ${FULL_IMAGE_NAME} .

if [ $? -ne 0 ]; then
    echo
    echo "❌ Docker build failed!"
    echo "Please check the error messages above."
    exit 1
fi

echo
echo "✅ Docker build completed successfully!"
echo

echo "========================================"
echo "Step 2: Pushing to Docker Hub"
echo "========================================"
echo

echo "Image: ${FULL_IMAGE_NAME}"
echo "Repository: ${DOCKERHUB_REPO}:${IMAGE_TAG}"
echo

# Handle Docker Hub login - always attempt login
echo "Attempting Docker Hub login..."
echo
docker login
if [ $? -ne 0 ]; then
    echo "❌ Docker login failed!"
    echo "Please run 'docker login' manually and try again."
    exit 1
fi
echo "✅ Docker login successful!"

echo

# Tag the image for Docker Hub
echo "Tagging image for Docker Hub..."
docker tag ${FULL_IMAGE_NAME} ${DOCKERHUB_REPO}:${IMAGE_TAG}
if [ $? -ne 0 ]; then
    echo "❌ Failed to tag image!"
    exit 1
fi

# Also tag as latest
docker tag ${FULL_IMAGE_NAME} ${DOCKERHUB_REPO}:latest
if [ $? -ne 0 ]; then
    echo "❌ Failed to tag as latest!"
    exit 1
fi

echo "✅ Images tagged successfully"
echo

# Push the versioned image
echo "Pushing versioned image (${IMAGE_TAG})..."
echo "This may take several minutes..."
echo

docker push ${DOCKERHUB_REPO}:${IMAGE_TAG}
if [ $? -ne 0 ]; then
    echo "❌ Failed to push versioned image!"
    exit 1
fi

echo "✅ Versioned image pushed successfully"
echo

# Push the latest tag
echo "Pushing latest tag..."
docker push ${DOCKERHUB_REPO}:latest
if [ $? -ne 0 ]; then
    echo "❌ Failed to push latest image!"
    exit 1
fi

echo "✅ Latest image pushed successfully"
echo

echo "========================================"
echo "✅ Build and Push completed successfully!"
echo "========================================"
echo
echo "Repository: ${DOCKERHUB_REPO}"
echo "Tags pushed:"
echo "  - ${IMAGE_TAG}"
echo "  - latest"
echo
echo "Your image is now available at:"
echo "  https://hub.docker.com/r/${DOCKERHUB_REPO}"
echo
echo "To pull the image:"
echo "  docker pull ${DOCKERHUB_REPO}:${IMAGE_TAG}"
echo "  docker pull ${DOCKERHUB_REPO}:latest"
echo
