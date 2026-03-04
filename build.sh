#!/bin/bash

# Exit on error
set -e

OS_NAME="ubuntu"
IMAGE_NAME="linux-commands-builder"

echo "Building Docker image: $IMAGE_NAME..."
docker build -t $IMAGE_NAME .

echo "Creating output directory for $OS_NAME..."
mkdir -p "$OS_NAME/man_files"
mkdir -p "$OS_NAME/tools"

echo "Running extraction script..."
docker run --rm \
    -v "$(pwd):/app" \
    $IMAGE_NAME -c "node scripts/extract-man.js $OS_NAME"

echo "Running generation script..."
docker run --rm \
    -v "$(pwd):/app" \
    $IMAGE_NAME -c "node scripts/generate-tools.js $OS_NAME"

echo "Done! Files are saved in the '$OS_NAME' directory."
