if [ "$CODEBUILD_BUILD_SUCCEEDING" != "1" ]; then
  echo "Build failed — skipping post-build"
  exit 0
fi

echo "updating cf2"

bash deployment/build/macros/update-cf2.sh \
    "$CF2_STACK_NAME" \
    "$AWS_REGION" \
    deployment/infrastructure/cf2.yml \
    "$IMAGE_TAG" \
    "$ENV" \
    "$CF1_STACK_NAME" \
    "$SHARED_STACK_NAME" \
    "$VPC_ID" \
    "$SUBNET_IDS" \
    "$CERTIFICATE_ARN"

echo "deploying to ecs"

ECS_CLUSTER=$(aws cloudformation describe-stacks \
    --stack-name "$CF2_STACK_NAME" \
    --region "$AWS_REGION" \
    --query "Stacks[0].Outputs[?OutputKey=='EcsClusterName'].OutputValue" \
    --output text)

ECS_SERVICE=$(aws cloudformation describe-stacks \
    --stack-name "$CF2_STACK_NAME" \
    --region "$AWS_REGION" \
    --query "Stacks[0].Outputs[?OutputKey=='EcsServiceName'].OutputValue" \
    --output text)

bash deployment/build/macros/deploy-ecs.sh \
    "$ECS_CLUSTER" \
    "$ECS_SERVICE" \
    "$AWS_REGION" \
    "iarsenic-${ENV}" \
    "${ECR_URL}/${ECR_NAME}:${IMAGE_TAG}"
