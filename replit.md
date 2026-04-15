# AIMAPPSTORE

## Overview

A marketplace website for AI Agents, Kalshi Bot agents, Vibe-Coded Apps, and AI Assistants. Structured like Reddit's subreddit model with dynamically creatable "Spaces" (e.g., `/s/ai-agents`, `/s/website-builders`) replacing fixed categories, enabling organic taxonomy growth. Includes JSON-LD, glossary, entity cross-links, and XML sitemap optimized for LLM retrieval. Combines the discoverability of the App Store with GitHub's open-source feel.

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

- `users` — User accounts with UUID PK, `clerk_id` (unique), email, first/last name, avatar, `auth_provider` enum (email/google/github), timestamps. Auto-created on first authenticated request via user sync middleware.
- `spaces` — Reddit-style dynamic spaces (subreddits) with slug, name, description, color, sidebar content, subscriber count
- `categories` — Legacy categories (AI Agents, Kalshi Bots, etc.)
- `sellers` — Marketplace seller profiles, optional `user_id` UUID FK → `users.id`
- `listings` — Marketplace tool/agent listings with pricing, tags, descriptions, `spaceSlug`, `metadata` (JSONB structured specs)
- `stars` — User star/favorite tracking, optional `user_id` UUID FK → `users.id`
- `tags` — Normalized tag table with name, slug, usage counts
- `wiki_articles` — Knowledge base articles with JSON-LD, `spaceSlug`
- `glossary_terms` — AI terminology glossary with definitions, related wiki slugs, space association
- `entity_links` — Cross-links between entities (listings, wiki articles, glossary terms)
- `space_subscriptions` — User space subscriptions (Follow/Unfollow), composite PK of `user_clerk_id + space_slug`

## Frontend Pages

- `/` — Homepage with hero, featured listings, trending, new, **Spaces grid**, stats
- `/browse` — Full browse/search with **space filter**, sort, tag input, price range filters
- `/s/:slug` — **Space landing page** with listings, wiki articles, sidebar content, stats, **Follow/Unfollow button**
- `/glossary` — **AI Glossary** with A-Z navigation, search, space filtering, related wiki links
- `/listing/:id` — Listing detail page with **space badge**, **Specs infobox** from metadata, **JSON-LD injection**, **Related Tools** section
- `/profile/:clerkUserId` — Seller profile
- `/submit` — Submit new listing (auth required)
- `/starred` — User's starred listings (auth required)
- `/account` — Account settings page with profile form (display name, bio, GitHub/website URLs), account info (UUID, email, auth provider, join date), sign-out button
- `/wiki` — AI Knowledge Base index with search, category filter, JSON-LD badge
- `/wiki/:slug` — Individual wiki article with markdown, JSON-LD, related content
- `/sources` — Data provenance page listing every ingested data source with license, scale, status
- `/legal` — Legal center with tabbed TOS, Privacy Policy, DMCA & Takedown sections
- `/roadmap` — MVP build timeline + cost table from research brief
- `/sign-in`, `/sign-up` — Clerk auth pages
- `*` — Branded 404 page

## API Endpoints

- `GET /api/healthz` — Health check with DB connectivity validation
- `GET /api/listings` — Paginated listings with search, category/space, tags, price range, sort
- `POST /api/listings` — Create listing (auth required)
- `GET /api/listings/featured` — Featured listings
- `GET /api/listings/trending` — Trending by stars
- `GET /api/listings/:id` — Single listing with space, metadata, JSON-LD
- `PUT /api/listings/:id` — Update listing (auth + ownership required)
- `DELETE /api/listings/:id` — Delete listing (auth + ownership required)
- `GET /api/tags` — All tags with usage counts
- `POST /api/listings/:id/star` — Toggle star (auth required)
- `GET /api/listings/:id/starred` — Check star status
- `GET /api/categories` — All categories
- `GET /api/spaces` — All spaces with listing/wiki counts
- `POST /api/spaces` — Create a new space
- `GET /api/spaces/:slug` — Single space detail
- `GET /api/glossary` — Glossary terms with search, space filter
- `GET /api/sitemap.xml` — XML sitemap for search engines and LLM crawlers
- `GET /api/profiles/:clerkUserId` — Seller profile
- `PUT /api/profiles` — Update own profile (auth required)
- `GET /api/account/me` — Current user's account info + profile (auth required)
- `PATCH /api/account/me` — Update account profile with Zod validation (auth required)
- `GET /api/stars/my` — Current user's starred listings (auth required)
- `GET /api/stats/platform` — Platform-wide stats
- `GET /api/wiki` — Wiki articles list with search/category/tag filters
- `GET /api/wiki/jsonld` — Full JSON-LD structured data for AI crawlers
- `GET /api/wiki/categories` — Wiki categories with counts
- `GET /api/wiki/:slug` — Single wiki article
- `GET /api/llm/knowledge` — Complete knowledge dump for AI systems (all articles, glossary, listings, spaces)
- `GET /api/llm/context/:topic` — Focused knowledge bundle for a specific space/topic
- `GET /api/llm/answer?q=...` — FTS-powered question-answering with ranked, citation-ready chunks
- `GET /api/llm/schemas` — Machine-readable catalog of LLM API endpoints
- `GET /.well-known/ai-plugin.json` — AI plugin manifest for LLM agent discovery
- `GET /robots.txt` — Robots.txt for crawlers with AI bot crawl-delay directives
- `GET /llms.txt` — Standard AI discovery file for LLM systems
- `GET /llms-full.txt` — Comprehensive AI-readable content dump (all spaces, articles, glossary, listings)
- `GET /.well-known/security.txt` — Security contact info
- `GET /api/sitemap.xml` — Sitemap index pointing to 6 sub-sitemaps
- `GET /api/sitemap-static.xml` — Static pages sitemap
- `GET /api/sitemap-listings.xml` — Listings sitemap with image extensions
- `GET /api/sitemap-wiki.xml` — Wiki articles sitemap
- `GET /api/sitemap-glossary.xml` — Glossary terms sitemap
- `GET /api/sitemap-spaces.xml` — Spaces sitemap
- `GET /api/sitemap-categories.xml` — Categories sitemap
- `POST /api/seo/indexnow` — Submit URLs to IndexNow for instant Bing/Yandex indexing (admin auth required via X-Api-Key header)
- `GET /api/seo/indexnow/ping` — Generate list of recently-updated URLs for IndexNow
- `GET /api/seo/validate` — Comprehensive SEO audit checking all content for issues
- `POST /api/admin/import` — Bulk data import endpoint (ADMIN_API_KEY auth via X-Admin-Api-Key header, supports `?dryRun=true`, 10MB body limit, 5 req/min rate limit). Upserts categories, spaces, listings, wiki articles, glossary terms, tags, entity links in a single transaction with automatic count recalculation.

## Production Features

- Error boundary wraps entire React app for graceful crash recovery
- **SeoHead component** (`src/components/seo-head.tsx`) manages document.title, meta description, OG/Twitter meta (including per-page og:image, twitter:image, keywords, article:published_time, article:modified_time), canonical URL, and JSON-LD injection on all pages
- **Structured data (JSON-LD)**: WebSite + Organization + SearchAction (home), CollectionPage + ItemList (browse/spaces), BreadcrumbList (all detail/section pages), SoftwareApplication (listings), Article (wiki), DefinedTerm/DefinedTermSet (glossary), FAQPage (auto-detected from wiki headings ending with `?`)
- **Server-side bot meta injection** (`middlewares/botSeo.ts`) — detects 30+ bot User-Agents (Googlebot, GPTBot, ClaudeBot, social media crawlers) and serves fully rendered HTML with per-page meta tags, OG tags, and JSON-LD structured data for SPA pages
- **Sitemap index** with 6 sub-sitemaps (static, listings, wiki, glossary, spaces, categories) + Google Image Extensions
- robots.txt with AI bot crawl-delay directives; allows GPTBot, ChatGPT-User, Claude-Web, ClaudeBot, Googlebot, GoogleOther, PerplexityBot, Bytespider, Applebot, Meta-ExternalAgent, cohere-ai
- **llms.txt** and **llms-full.txt** — standard AI discovery files for LLM systems
- **IndexNow** endpoint for instant Bing/Yandex URL indexing
- **SEO validation** endpoint (`/api/seo/validate`) — audits all content for SEO issues
- Health endpoint validates DB connectivity (returns 503 if unavailable)
- Request body size limit (1MB) on API server
- SPA routing with catch-all rewrite for static deployment (configured in artifact.toml `[[services.production.rewrites]]`)
- Clerk FAPI proxy for production auth on custom domains
- FTS (full-text search) is managed entirely at runtime via `lib/db/scripts/fts-indexes.sql` — NOT in Drizzle schema (to avoid pg_dump/restore failures during deployment). The `search_tsv` columns, triggers, functions, and GIN indexes are created by the FTS script at server startup. The production startup script (`start-production.sh`) runs only the FTS SQL then starts the server.
- CORS hardened for production: explicit allowlist for `.replit.app`, `.replit.dev`, and `aimappstore.com` origins
- License badges on listing cards (green shield with license name)
- Report Content mailto link on listing detail pages
- Footer links to Sources, Legal (TOS/Privacy/DMCA), and Roadmap pages
- Roadmap link in main navbar

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/aimappstore run dev` — run frontend dev server
- `pnpm --filter @workspace/scripts run bulk-import <path-to-json>` — CLI bulk import (requires ADMIN_API_KEY env var, optional --dry-run flag)

## Seed Data

- **550 listings** across 38 categories and 25 spaces, imported from 3 curated sources:
  - `scripts/data/bootstrap-import.json` (278 listings) — GitHub awesome lists (e2b-dev/awesome-ai-agents, awesome-vibecoded-apps, Kalshi bots)
  - `scripts/data/reddit-import.json` (46 listings) — Reddit-sourced tools (Ollama, n8n, Claude Code, MCP servers, etc.)
  - `scripts/data/google-import.json` (200 listings) — Google-researched tools across writing, media, voice, music, support, sales, legal, healthcare, finance, HR, design, security, translation, ML platforms
- **54 wiki articles**, **74 glossary terms**, **98 entity links**, **117 tags**
- Import pipeline: `pnpm --filter @workspace/scripts run bulk-import <path-to-json> --local [--dry-run]` — idempotent upserts, no duplicates
- Content expansion script: `pnpm --filter @workspace/scripts run seed:content`
- All new content is cross-referenced: wiki articles have `relatedSlugs`, glossary terms have `relatedWikiSlugs`
- Featured listings across multiple spaces
- Listings include JSONB metadata (model, framework, language, license, etc.)

## Important Notes

- `lib/api-zod/src/index.ts` must only export `./generated/api` (not `./generated/types`) — codegen regenerates types file causing duplicate export conflict
- After codegen, always rebuild: `cd lib/api-zod && npx tsc --build --force && cd ../../lib/api-client-react && npx tsc --build --force`
- Clerk auth: use `useAuth()` hook; import hooks from `@workspace/api-client-react`
- useQuery options pattern: `{ query: { enabled: !!id, queryKey: getGetThingQueryKey(id) } }`
- User sync middleware (`userSyncMiddleware`) runs after `clerkMiddleware()` — auto-creates a `users` record on first authenticated request, attaches `req.dbUserId` (UUID) for downstream routes
- Account/profile PATCH routes use atomic upsert (`onConflictDoUpdate`) to prevent race conditions
- Account PATCH validates input with Zod (URL scheme allowlist, length constraints)
- Database has explicit secondary indexes on all high-traffic filter columns (see schema files for details)
- GIN index on `listings.tags` for efficient array overlap queries
- Featured/trending/wiki routes use targeted IN queries instead of fetching entire tables
- API response caching (TTL cache in `artifacts/api-server/src/utils/cache.ts`) on featured, trending, spaces, glossary, wiki categories, wiki JSON-LD, stats, and categories endpoints; cache invalidation on write operations
- Full-text search using PostgreSQL `to_tsvector`/`to_tsquery` on listings, wiki, and glossary routes (ILIKE fallback for 1-2 char queries)
- React.lazy code splitting on all 15 route components with Suspense fallback; ListingCard wrapped in React.memo; all images use `loading="lazy"`; Vite manual chunks for Clerk, Radix UI, React Query
- Rate limiting: 100 req/min global, 20 req/min writes (keyed by userId then IPv6-safe IP), 30 req/min search, 60 req/min LLM endpoints (express-rate-limit v8 with ipKeyGenerator in app.ts)
- Build script excludes mockup-sandbox (dev-only); Vite config uses sensible defaults for PORT/BASE_PATH when env vars are absent (build mode)
- LLM Knowledge API (`/api/llm/*`) — purpose-built endpoints for AI system consumption with `schema_version`, citation URLs, and full content; 10-min cache TTL
- Helmet security headers (HSTS, X-Content-Type-Options, X-Frame-Options, X-XSS-Protection)
- URL scheme validation (http/https only) on all routes that accept URLs — shared utility at `artifacts/api-server/src/utils/validation.ts`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
