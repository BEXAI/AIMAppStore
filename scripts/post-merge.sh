#!/bin/bash
set -e
pnpm install --frozen-lockfile
psql "$DATABASE_URL" -f lib/db/scripts/fts-indexes.sql
pnpm --filter db push
