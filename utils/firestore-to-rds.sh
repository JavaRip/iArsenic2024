#!/bin/bash
set -euo pipefail

ENV=${1:-}

if [ "$ENV" != "staging" ] && [ "$ENV" != "production" ]; then
    echo "Usage: $0 staging|production"
    exit 1
fi

CREDS_DIR="$HOME/.config/iarsenic"

if [ "$ENV" = "staging" ]; then
    FIREBASE_PROJECT="iarsenic-staging"
    export GOOGLE_APPLICATION_CREDENTIALS="$CREDS_DIR/iarsenic-staging-cred.json"
else
    FIREBASE_PROJECT="iarsenic"
    export GOOGLE_APPLICATION_CREDENTIALS="$CREDS_DIR/iarsenic-prod-cred.json"
fi

if [ ! -f "$GOOGLE_APPLICATION_CREDENTIALS" ]; then
    echo "Error: credentials not found at $GOOGLE_APPLICATION_CREDENTIALS"
    echo "Move your service account key there and try again."
    exit 1
fi

REGION="ap-south-1"
CF2_STACK="iarsenic-${ENV}-cf2"
SECRET_ID="iarsenic-${ENV}-db-master"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "======================================="
echo "ENV:              $ENV"
echo "Firebase project: $FIREBASE_PROJECT"
echo "Credentials:      $GOOGLE_APPLICATION_CREDENTIALS"
echo "CF2 stack:        $CF2_STACK"
echo "======================================="

# ── 1. Export from Firestore ─────────────────────────────────────────────────

echo ""
echo "--- Exporting from Firestore ---"
cd "$REPO_ROOT/app/migrations/dbUtils"
npx tsx firestoreToJson.ts "$FIREBASE_PROJECT"

EXPORT_DIR="$REPO_ROOT/app/migrations/dbUtils/firestore-export/$FIREBASE_PROJECT/$(ls "firestore-export/$FIREBASE_PROJECT" | sort | tail -1)"
echo "Export dir: $EXPORT_DIR"

# ── 2. Fetch DB credentials from AWS ─────────────────────────────────────────

echo ""
echo "--- Fetching DB credentials from AWS ---"

DB_HOST=$(aws cloudformation describe-stacks \
    --stack-name "$CF2_STACK" \
    --region "$REGION" \
    --query "Stacks[0].Outputs[?OutputKey=='RdsEndpoint'].OutputValue" \
    --output text)

if [ -z "$DB_HOST" ]; then
    echo "Error: no RdsEndpoint output in $CF2_STACK — has the stack been deployed?"
    exit 1
fi

SECRET_JSON=$(aws secretsmanager get-secret-value \
    --secret-id "$SECRET_ID" \
    --region "$REGION" \
    --query 'SecretString' \
    --output text 2>&1) || {
    echo "Error: secret $SECRET_ID not found — has the $ENV stack been deployed?"
    exit 1
}

DB_PASSWORD=$(echo "$SECRET_JSON" \
    | python3 -c "import json,sys; print(json.load(sys.stdin)['password'])")

echo "DB_HOST: $DB_HOST"

# ── 3. Apply schema (idempotent) ─────────────────────────────────────────────

echo ""
echo "--- Applying schema ---"
cd "$REPO_ROOT/app"
PGPASSWORD="$DB_PASSWORD" psql \
    -h "$DB_HOST" \
    -U iarsenic \
    -d iarsenic \
    -f migrations/001_init.sql

# ── 4. Import data ───────────────────────────────────────────────────────────

echo ""
echo "--- Importing data ---"
DB_HOST="$DB_HOST" \
DB_PASSWORD="$DB_PASSWORD" \
DB_USER=iarsenic \
DB_NAME=iarsenic \
npx tsx migrations/import-from-firestore.ts "$EXPORT_DIR"

echo ""
echo "======================================="
echo "Done."
echo "======================================="
