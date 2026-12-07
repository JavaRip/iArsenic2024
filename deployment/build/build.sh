echo "Logging in to Amazon ECR..."

aws ecr get-login-password \
    --region "$AWS_REGION" \
    | docker login \
    --username AWS \
    --password-stdin "$ECR_URL"

echo "Building and pushing app image..."

bash deployment/build/macros/update-image.sh \
    "./app" \
    "$ECR_URL" \
    "$ECR_NAME" \
    "$IMAGE_TAG" \
    "$IMAGE_TAG_PREV" \
    "$ENV"
