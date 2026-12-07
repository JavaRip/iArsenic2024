#!/bin/bash

STACK_NAME=$1
REGION=$2
CF_FILE=$3
ECR_TAG=$4
ENV=$5
CF1_STACK_NAME=$6
SHARED_STACK_NAME=$7
VPC_ID=$8
SUBNET_IDS=$9
CERTIFICATE_ARN=${10}

get_stack_status() {
  local STACK_STATUS; STACK_STATUS=$( \
    aws cloudformation describe-stacks --stack-name "$STACK_NAME" \
    | jq -r '.Stacks[0].StackStatus'
  )
  echo "$STACK_STATUS"
}

create_or_update_stack() {
  if [ "$1" != "create" ] && [ "$1" != "update" ]
  then
    echo "invalid parameter $1"
    exit 1
  fi

  # Write parameters to a temp file — avoids AWS CLI shorthand splitting
  # comma-separated SubnetIds as multiple values
  PARAMS_FILE=$(mktemp /tmp/cf2-params-XXXXXX.json)
  cat > "$PARAMS_FILE" <<EOF
[
  {"ParameterKey": "EcrTag",          "ParameterValue": "$ECR_TAG"},
  {"ParameterKey": "EnvType",         "ParameterValue": "$ENV"},
  {"ParameterKey": "Cf1StackName",    "ParameterValue": "$CF1_STACK_NAME"},
  {"ParameterKey": "SharedStackName", "ParameterValue": "$SHARED_STACK_NAME"},
  {"ParameterKey": "VpcId",           "ParameterValue": "$VPC_ID"},
  {"ParameterKey": "SubnetIds",       "ParameterValue": "$SUBNET_IDS"},
  {"ParameterKey": "CertificateArn",  "ParameterValue": "$CERTIFICATE_ARN"}
]
EOF

  aws cloudformation "$1"-stack \
    --stack-name "$STACK_NAME" \
    --template-body file://"$CF_FILE" \
    --capabilities CAPABILITY_NAMED_IAM \
    --region "$REGION" \
    --parameters file://"$PARAMS_FILE"

  rm -f "$PARAMS_FILE"
}

echo 'Create/update cf2 stack'

STACK_STATUS="$(get_stack_status)"
echo "$STACK_STATUS"

if [ "$STACK_STATUS" = "" ]
then
  create_or_update_stack "create"
elif [ "$STACK_STATUS" = "CREATE_COMPLETE" ] || \
     [ "$STACK_STATUS" = "UPDATE_COMPLETE" ] || \
     [ "$STACK_STATUS" = "UPDATE_ROLLBACK_COMPLETE" ]
then
  create_or_update_stack "update"
else
  echo 'stack status invalid'
  exit 1
fi

echo 'Waiting for cf2 stack...'

while true; do
  STACK_STATUS="$(get_stack_status)"
  echo "STACK STATUS: $STACK_STATUS"

  case "$STACK_STATUS" in
    CREATE_COMPLETE|UPDATE_COMPLETE|UPDATE_COMPLETE_CLEANUP_IN_PROGRESS|UPDATE_ROLLBACK_COMPLETE)
      break ;;
    CREATE_IN_PROGRESS|UPDATE_IN_PROGRESS)
      sleep 10 ;;
    *)
      echo 'STACK CREATE FAILED'
      exit 1 ;;
  esac
done

echo 'Stack create complete'
exit 0
