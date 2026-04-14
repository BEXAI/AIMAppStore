#!/bin/sh
set -e

echo "Creating FTS prerequisites (unaccent extension + immutable_unaccent function)..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/scripts/fts-prerequisites.sql

echo "Running database schema push..."
pnpm --filter db push

echo "Applying FTS indexes..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/scripts/fts-indexes.sql

echo "Starting API server..."
exec node --enable-source-maps artifacts/api-server/dist/index.mjs
