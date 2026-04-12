#!/bin/bash
set -e
pnpm install --frozen-lockfile
pnpm --filter db push
psql "$DATABASE_URL" -f lib/db/scripts/fts-indexes.sql
