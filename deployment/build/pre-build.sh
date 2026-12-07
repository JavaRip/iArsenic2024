echo "updating shared"

bash deployment/build/macros/update-shared.sh \
    "$SHARED_STACK_NAME" \
    "$AWS_REGION" \
    deployment/infrastructure/shared.yml

echo "updating cf1"

bash deployment/build/macros/update-cf1.sh \
    "$CF1_STACK_NAME" \
    "$CF2_STACK_NAME" \
    "$AWS_REGION" \
    deployment/infrastructure/cf1.yml \
    "$ENV" \
    "$BRANCH"
