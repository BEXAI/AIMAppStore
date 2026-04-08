# AIMAPPSTORE

## Overview

A marketplace website for AI Agents, Kalshi Bot agents, Vibe-Coded Apps, and AI Assistants. Combines the discoverability of the App Store with GitHub's open-source feel. Includes a JSON-LD-optimized wiki/knowledge base for AI tools.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite + Tailwind CSS v4 + wouter (routing)
- **Backend**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Clerk (@clerk/react on frontend, @clerk/express on backend)
- **API contract**: OpenAPI spec + Orval codegen (React Query hooks + Zod schemas)
- **Build**: esbuild (CJS bundle for API server)

## Artifacts

- **aimappstore** (web, `/`): Main marketplace frontend (React + Vite), deployed as static files
- **api-server** (api, `/api`): Express 5 API server, deployed as autoscale Node.js service
- **mockup-sandbox** (design): Component preview server (dev only)

## Database Tables

- `categories` — AI Agents, Kalshi Bots, Vibe-Coded Apps, AI Assistants
- `sellers` — Marketplace seller profiles
- `listings` — Marketplace tool/agent listings with pricing, tags, descriptions
- `stars` — User star/favorite tracking
- `tags` — Normalized tag table with name, slug, usage counts
- `wiki_articles` — Knowledge base articles with JSON-LD structured data

## Frontend Pages

- `/` — Homepage with hero, featured listings, trending, new, categories, stats
- `/browse` — Full browse/search with category, sort, tag input, price range filters
- `/listing/:id` — Listing detail page with Get/Buy CTA
- `/profile/:clerkUserId` — Seller profile
- `/submit` — Submit new listing (auth required)
- `/starred` — User's starred listings (auth required)
- `/wiki` — AI Knowledge Base index with search, category filter, JSON-LD badge
- `/wiki/:slug` — Individual wiki article with markdown, JSON-LD, related content
- `/sign-in`, `/sign-up` — Clerk auth pages
- `*` — Branded 404 page

## API Endpoints

- `GET /api/healthz` — Health check with DB connectivity validation
- `GET /api/listings` — Paginated listings with search, category, tags, price range, sort
- `POST /api/listings` — Create listing (auth required)
- `GET /api/listings/featured` — Featured listings
- `GET /api/listings/trending` — Trending by stars
- `GET /api/listings/:id` — Single listing
- `PUT /api/listings/:id` — Update listing (auth + ownership required)
- `DELETE /api/listings/:id` — Delete listing (auth + ownership required)
- `GET /api/tags` — All tags with usage counts
- `POST /api/listings/:id/star` — Toggle star (auth required, validates listing exists)
- `GET /api/listings/:id/starred` — Check star status
- `GET /api/categories` — All categories
- `GET /api/profiles/:clerkUserId` — Seller profile
- `PUT /api/profiles` — Update own profile (auth required)
- `GET /api/stars/my` — Current user's starred listings (auth required)
- `GET /api/stats/platform` — Platform-wide stats
- `GET /api/wiki` — Wiki articles list with search/category/tag filters
- `GET /api/wiki/jsonld` — Full JSON-LD structured data for AI crawlers
- `GET /api/wiki/categories` — Wiki categories with counts
- `GET /api/wiki/:slug` — Single wiki article

## Production Features

- Error boundary wraps entire React app for graceful crash recovery
- SEO meta tags (Open Graph, Twitter Card) in index.html
- Health endpoint validates DB connectivity (returns 503 if unavailable)
- Request body size limit (1MB) on API server
- SPA routing with catch-all rewrite for static deployment
- Clerk FAPI proxy for production auth on custom domains

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/aimappstore run dev` — run frontend dev server

## Seed Data

- 4 categories, 10 marketplace listings, 49 tags, 8 wiki knowledge base articles
- Featured listings across all categories

## Important Notes

- `lib/api-zod/src/index.ts` must only export `./generated/api` (not `./generated/types`) — codegen regenerates types file causing duplicate export conflict
- After codegen, always rebuild: `cd lib/api-zod && npx tsc --build --force && cd ../../lib/api-client-react && npx tsc --build --force`
- Clerk auth: use `useAuth()` hook; import hooks from `@workspace/api-client-react`
- useQuery options pattern: `{ query: { enabled: !!id, queryKey: getGetThingQueryKey(id) } }`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
