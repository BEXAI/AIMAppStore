#!/bin/sh
set -e

echo "Applying FTS triggers and indexes..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/scripts/fts-indexes.sql

echo "Starting API server..."
exec node --enable-source-maps artifacts/api-server/dist/index.mjs
