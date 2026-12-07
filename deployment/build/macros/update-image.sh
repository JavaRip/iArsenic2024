#!/bin/bash

BUILD_DIR=$1
ECR_URL=$2
IMAGE_REPO_NAME=$3
IMAGE_TAG=$4
PREV_IMAGE_TAG=$5
ENV=$6

aws ecr describe-images \
  --repository-name "$IMAGE_REPO_NAME" \
  --image-ids=imageTag="$IMAGE_TAG" > /dev/null 2>&1

IMAGE_EXISTS=$?

if [ ! $IMAGE_EXISTS -eq 0 ]; then
  echo "BUILDING $BUILD_DIR IMAGE WITH TAG $IMAGE_TAG"

  if [ -n "$PREV_IMAGE_TAG" ]; then
    echo "Attempting to pull cache image: $ECR_URL/$IMAGE_REPO_NAME:$PREV_IMAGE_TAG"
    docker pull "$ECR_URL/$IMAGE_REPO_NAME:$PREV_IMAGE_TAG" || echo "No previous image found or failed to pull."
    CACHE_FROM="--cache-from=$ECR_URL/$IMAGE_REPO_NAME:$PREV_IMAGE_TAG"
  else
    CACHE_FROM=""
  fi

  docker build $CACHE_FROM \
    --build-arg ENV="$ENV" \
    --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID="$NEXT_PUBLIC_GOOGLE_CLIENT_ID" \
    --progress=plain "$BUILD_DIR" -t "$IMAGE_REPO_NAME:$IMAGE_TAG"

  docker tag "$IMAGE_REPO_NAME:$IMAGE_TAG" "$ECR_URL/$IMAGE_REPO_NAME:$IMAGE_TAG"
  docker push "$ECR_URL/$IMAGE_REPO_NAME:$IMAGE_TAG"
else
  echo "IMAGE WITH TAG $IMAGE_TAG ALREADY EXISTS, SKIPPING BUILD OF $BUILD_DIR IMAGE"
fi
