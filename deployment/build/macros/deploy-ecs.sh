#!/bin/bash

CLUSTER=$1
SERVICE=$2
REGION=$3
TASK_FAMILY=$4
IMAGE_URI=$5

MAX_WAIT_SECONDS=${ECS_DEPLOY_TIMEOUT:-900}   # default 15 min; override with ECS_DEPLOY_TIMEOUT
ELAPSED=0

# Take the current task definition, replace the image, register a new revision
echo "Fetching current task definition for $TASK_FAMILY..."

CURRENT_DEF=$(aws ecs describe-task-definition \
    --task-definition "$TASK_FAMILY" \
    --region "$REGION" \
    --query 'taskDefinition' \
    --output json)

NEW_DEF=$(echo "$CURRENT_DEF" \
    | jq --arg IMAGE "$IMAGE_URI" \
        '.containerDefinitions[0].image = $IMAGE
        | del(
            .taskDefinitionArn,
            .revision,
            .status,
            .requiresAttributes,
            .placementConstraints,
            .compatibilities,
            .registeredAt,
            .registeredBy
        )')

echo "Registering new task definition with image: $IMAGE_URI"

NEW_TASK_DEF_ARN=$(aws ecs register-task-definition \
    --region "$REGION" \
    --cli-input-json "$NEW_DEF" \
    --query 'taskDefinition.taskDefinitionArn' \
    --output text)

echo "Registered: $NEW_TASK_DEF_ARN"

echo "Updating ECS service..."

aws ecs update-service \
    --cluster "$CLUSTER" \
    --service "$SERVICE" \
    --task-definition "$NEW_TASK_DEF_ARN" \
    --region "$REGION" \
    --output text \
    --query 'service.serviceName'

echo "Monitoring deployment (timeout: ${MAX_WAIT_SECONDS}s)..."

while true; do
    SERVICE_JSON=$(aws ecs describe-services \
        --cluster "$CLUSTER" \
        --services "$SERVICE" \
        --region "$REGION" \
        --query 'services[0]' \
        --output json)

    RUNNING=$(echo "$SERVICE_JSON" | jq -r '.deployments[] | select(.status=="PRIMARY") | .runningCount')
    PENDING=$(echo "$SERVICE_JSON" | jq -r '.deployments[] | select(.status=="PRIMARY") | .pendingCount')
    DESIRED=$(echo "$SERVICE_JSON" | jq -r '.deployments[] | select(.status=="PRIMARY") | .desiredCount')
    DEPLOY_COUNT=$(echo "$SERVICE_JSON" | jq -r '.deployments | length')
    ROLLOUT_STATE=$(echo "$SERVICE_JSON" | jq -r '.deployments[] | select(.status=="PRIMARY") | .rolloutState // "N/A"')

    echo "[${ELAPSED}s] state=$ROLLOUT_STATE deployments=$DEPLOY_COUNT running=$RUNNING pending=$PENDING desired=$DESIRED"

    # Circuit breaker failure (when enabled)
    if [ "$ROLLOUT_STATE" = "FAILED" ]; then
        echo "Deployment FAILED (circuit breaker)"
        exit 1
    fi

    # Successful when only one deployment remains, all tasks running, none pending
    if [ "$DEPLOY_COUNT" -eq 1 ] && [ "$RUNNING" = "$DESIRED" ] && [ "$PENDING" = "0" ]; then
        echo "Deployment succeeded"
        exit 0
    fi

    if [ "$ELAPSED" -ge "$MAX_WAIT_SECONDS" ]; then
        echo "Deployment timed out after ${MAX_WAIT_SECONDS}s"
        exit 1
    fi

    sleep 15
    ELAPSED=$((ELAPSED + 15))
done
