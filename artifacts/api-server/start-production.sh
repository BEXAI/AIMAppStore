#!/bin/sh
set -e

echo "Applying FTS triggers and indexes..."
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f lib/db/scripts/fts-indexes.sql

echo "Applying entity_links unique constraint..."
psql "$DATABASE_URL" -c "CREATE UNIQUE INDEX IF NOT EXISTS entity_links_unique_idx ON entity_links (source_type, source_slug, target_type, target_slug, relationship);"

echo "Running production seed (skips if data already exists)..."
node --enable-source-maps artifacts/api-server/dist/seed-production.mjs

echo "Starting API server..."
exec node --enable-source-maps artifacts/api-server/dist/index.mjs
