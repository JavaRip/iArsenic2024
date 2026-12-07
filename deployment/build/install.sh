#!/bin/bash

if [ "$ENV" = "production" ]; then
    export BRANCH="main"
    export CF1_STACK_NAME="iarsenic-production-cf1"
    export CF2_STACK_NAME="iarsenic-production-cf2"
    export CERTIFICATE_ARN="arn:aws:acm:ap-south-1:646619817897:certificate/f605f3e9-ad67-4214-b16b-12af7f2fd29f"
elif [ "$ENV" = "staging" ]; then
    export BRANCH="develop"
    export CF1_STACK_NAME="iarsenic-staging-cf1"
    export CF2_STACK_NAME="iarsenic-staging-cf2"
    export CERTIFICATE_ARN="arn:aws:acm:ap-south-1:646619817897:certificate/f605f3e9-ad67-4214-b16b-12af7f2fd29f"
else
    echo "invalid ENV parameter: $ENV"
    exit 1
fi

export SHARED_STACK_NAME="iarsenic-shared"

# Discover default VPC and its default subnets automatically
export VPC_ID=$(aws ec2 describe-vpcs \
    --region "$AWS_REGION" \
    --filters "Name=is-default,Values=true" \
    --query 'Vpcs[0].VpcId' \
    --output text)

export SUBNET_IDS=$(aws ec2 describe-subnets \
    --region "$AWS_REGION" \
    --filters "Name=vpc-id,Values=$VPC_ID" "Name=defaultForAz,Values=true" \
    --query 'Subnets[*].SubnetId' \
    --output text \
    | tr '\t' ',')

# Tag is derived from commits touching app/ — env suffix is appended because
# NEXT_PUBLIC_ env vars are compiled into the image at build time
export IMAGE_TAG=$(git log -1 app/ | grep commit | head -1 | awk '{ print $2 }')-$ENV
export IMAGE_TAG_PREV=$(git log -2 --skip=1 app/ | grep commit | head -1 | awk '{ print $2 }')-$ENV

export ECR_URL="${AWS_ACCOUNT}.dkr.ecr.${AWS_REGION}.amazonaws.com"

echo "============================="
echo "ENV:            $ENV"
echo "BRANCH:         $BRANCH"
echo "AWS_REGION:     $AWS_REGION"
echo "AWS_ACCOUNT:    $AWS_ACCOUNT"
echo "ECR_URL:        $ECR_URL"
echo "ECR_NAME:       $ECR_NAME"
echo "IMAGE_TAG:      $IMAGE_TAG"
echo "IMAGE_TAG_PREV: $IMAGE_TAG_PREV"
echo "CF1_STACK_NAME: $CF1_STACK_NAME"
echo "CF2_STACK_NAME: $CF2_STACK_NAME"
echo "VPC_ID:         $VPC_ID"
echo "SUBNET_IDS:     $SUBNET_IDS"
echo "CERTIFICATE_ARN: $CERTIFICATE_ARN"
echo "GOOGLE_CLIENT_ID set: $([ -n "$NEXT_PUBLIC_GOOGLE_CLIENT_ID" ] && echo YES || echo NO)"
echo "============================="
