#!/bin/bash

STACK_NAME=$1
REGION=$2
CF_FILE=$3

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

  aws cloudformation "$1"-stack \
    --stack-name "$STACK_NAME" \
    --template-body file://"$CF_FILE" \
    --capabilities CAPABILITY_NAMED_IAM \
    --region "$REGION"
}

echo 'Create/update shared stack'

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

echo 'Waiting for shared stack...'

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
