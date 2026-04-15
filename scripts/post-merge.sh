#!/bin/bash
set -e
pnpm install --frozen-lockfile
psql "$DATABASE_URL" -f lib/db/scripts/fts-indexes.sql
psql "$DATABASE_URL" -c "CREATE UNIQUE INDEX IF NOT EXISTS entity_links_unique_idx ON entity_links (source_type, source_slug, target_type, target_slug, relationship);"
pnpm --filter db push
