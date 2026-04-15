import { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import {
  listingsTable,
  categoriesTable,
  spacesTable,
  wikiArticlesTable,
  glossaryTermsTable,
} from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { apiCache } from "../utils/cache";

const BASE_URL = "https://aimappstore.com";
const OG_IMAGE = `${BASE_URL}/opengraph.jpg`;
const SITE_NAME = "AIMAPPSTORE";
const DEFAULT_DESCRIPTION =
  "The marketplace for AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants. Discover, share, and trade tools shaping the AI frontier.";

const BOT_UA_PATTERNS = [
  /googlebot/i,
  /bingbot/i,
  /slurp/i,
  /duckduckbot/i,
  /baiduspider/i,
  /yandexbot/i,
  /facebot/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /linkedinbot/i,
  /whatsapp/i,
  /telegrambot/i,
  /discordbot/i,
  /applebot/i,
  /gptbot/i,
  /chatgpt-user/i,
  /claudebot/i,
  /anthropic-ai/i,
  /perplexitybot/i,
  /cohere-ai/i,
  /meta-externalagent/i,
  /googleother/i,
  /ia_archiver/i,
  /mj12bot/i,
  /semrushbot/i,
  /ahrefsbot/i,
  /rogerbot/i,
  /embedly/i,
  /quora link preview/i,
  /pinterest/i,
  /redditbot/i,
  /slackbot/i,
];

function isBot(ua: string | undefined): boolean {
  if (!ua) return false;
  return BOT_UA_PATTERNS.some((p) => p.test(ua));
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  ogType: string;
  ogImage: string;
  jsonLd: Record<string, unknown> | Record<string, unknown>[];
  keywords?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

function renderBotHtml(meta: PageMeta): string {
  const fullTitle = meta.title.includes(SITE_NAME)
    ? meta.title
    : `${meta.title} | ${SITE_NAME}`;

  const jsonLdItems = Array.isArray(meta.jsonLd) ? meta.jsonLd : [meta.jsonLd];
  const jsonLdScripts = jsonLdItems
    .map((ld) => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`)
    .join("\n    ");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
    <title>${escapeHtml(fullTitle)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}" />
    <meta name="theme-color" content="#7c3aed" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="canonical" href="${escapeHtml(meta.canonical)}" />
    ${meta.keywords ? `<meta name="keywords" content="${escapeHtml(meta.keywords)}" />` : ""}
    <meta property="og:type" content="${escapeHtml(meta.ogType)}" />
    <meta property="og:title" content="${escapeHtml(fullTitle)}" />
    <meta property="og:description" content="${escapeHtml(meta.description)}" />
    <meta property="og:url" content="${escapeHtml(meta.canonical)}" />
    <meta property="og:image" content="${escapeHtml(meta.ogImage)}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    ${meta.publishedTime ? `<meta property="article:published_time" content="${escapeHtml(meta.publishedTime)}" />` : ""}
    ${meta.modifiedTime ? `<meta property="article:modified_time" content="${escapeHtml(meta.modifiedTime)}" />` : ""}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(fullTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(meta.description)}" />
    <meta name="twitter:image" content="${escapeHtml(meta.ogImage)}" />
    ${jsonLdScripts}
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
}

async function getListingMeta(id: string): Promise<PageMeta | null> {
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return null;

  const cacheKey = `bot:listing:${numId}`;
  const cached = apiCache.get<PageMeta>(cacheKey);
  if (cached) return cached;

  const [listing] = await db
    .select()
    .from(listingsTable)
    .where(eq(listingsTable.id, numId))
    .limit(1);

  if (!listing) return null;

  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.slug, listing.categorySlug))
    .limit(1);

  let spaceName: string | null = null;
  if (listing.spaceSlug) {
    const [s] = await db
      .select()
      .from(spacesTable)
      .where(eq(spacesTable.slug, listing.spaceSlug))
      .limit(1);
    if (s) spaceName = s.name;
  }

  const categoryName = spaceName ?? category?.name ?? listing.categorySlug;
  const meta: PageMeta = {
    title: `${listing.title} — ${categoryName}`,
    description: listing.description.slice(0, 160),
    canonical: `${BASE_URL}/listing/${listing.id}`,
    ogType: "product",
    ogImage: listing.imageUrl ?? OG_IMAGE,
    keywords: listing.tags.join(", "),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "@id": `${BASE_URL}/listing/${listing.id}`,
        name: listing.title,
        description: listing.description,
        url: listing.demoUrl ?? `${BASE_URL}/listing/${listing.id}`,
        applicationCategory: categoryName,
        offers: {
          "@type": "Offer",
          price: listing.isFree ? "0" : (listing.price ?? "0"),
          priceCurrency: "USD",
        },
        author: { "@type": "Person", name: listing.sellerName },
        interactionStatistic: {
          "@type": "InteractionCounter",
          interactionType: "https://schema.org/LikeAction",
          userInteractionCount: listing.starCount,
        },
        keywords: listing.tags.join(", "),
        ...(listing.repoUrl ? { codeRepository: listing.repoUrl } : {}),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Browse", item: `${BASE_URL}/browse` },
          { "@type": "ListItem", position: 3, name: listing.title, item: `${BASE_URL}/listing/${listing.id}` },
        ],
      },
    ],
  };

  apiCache.set(cacheKey, meta, 300);
  return meta;
}

async function getWikiMeta(slug: string): Promise<PageMeta | null> {
  const cacheKey = `bot:wiki:${slug}`;
  const cached = apiCache.get<PageMeta>(cacheKey);
  if (cached) return cached;

  const [article] = await db
    .select()
    .from(wikiArticlesTable)
    .where(eq(wikiArticlesTable.slug, slug))
    .limit(1);

  if (!article) return null;

  const meta: PageMeta = {
    title: article.title,
    description: article.summary.slice(0, 160),
    canonical: `${BASE_URL}/wiki/${article.slug}`,
    ogType: "article",
    ogImage: OG_IMAGE,
    keywords: article.tags.join(", "),
    publishedTime: article.createdAt.toISOString(),
    modifiedTime: article.updatedAt.toISOString(),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${BASE_URL}/wiki/${article.slug}`,
        headline: article.title,
        description: article.summary,
        articleBody: article.content,
        keywords: article.tags.join(", "),
        datePublished: article.createdAt.toISOString(),
        dateModified: article.updatedAt.toISOString(),
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: BASE_URL,
        },
        interactionStatistic: {
          "@type": "InteractionCounter",
          interactionType: "https://schema.org/ViewAction",
          userInteractionCount: article.viewCount,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Wiki", item: `${BASE_URL}/wiki` },
          { "@type": "ListItem", position: 3, name: article.title, item: `${BASE_URL}/wiki/${article.slug}` },
        ],
      },
    ],
  };

  apiCache.set(cacheKey, meta, 300);
  return meta;
}

async function getGlossaryMeta(slug: string): Promise<PageMeta | null> {
  const cacheKey = `bot:glossary:${slug}`;
  const cached = apiCache.get<PageMeta>(cacheKey);
  if (cached) return cached;

  const [term] = await db
    .select()
    .from(glossaryTermsTable)
    .where(eq(glossaryTermsTable.slug, slug))
    .limit(1);

  if (!term) return null;

  const meta: PageMeta = {
    title: `${term.term} — AI Glossary`,
    description: term.definition.slice(0, 160),
    canonical: `${BASE_URL}/glossary/${term.slug}`,
    ogType: "article",
    ogImage: OG_IMAGE,
    modifiedTime: term.updatedAt.toISOString(),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "DefinedTerm",
        "@id": `${BASE_URL}/glossary/${term.slug}`,
        name: term.term,
        description: term.definition,
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          name: "AIMAPPSTORE AI Glossary",
          url: `${BASE_URL}/glossary`,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Glossary", item: `${BASE_URL}/glossary` },
          { "@type": "ListItem", position: 3, name: term.term, item: `${BASE_URL}/glossary/${term.slug}` },
        ],
      },
    ],
  };

  apiCache.set(cacheKey, meta, 300);
  return meta;
}

async function getSpaceMeta(slug: string): Promise<PageMeta | null> {
  const cacheKey = `bot:space:${slug}`;
  const cached = apiCache.get<PageMeta>(cacheKey);
  if (cached) return cached;

  const [space] = await db
    .select()
    .from(spacesTable)
    .where(eq(spacesTable.slug, slug))
    .limit(1);

  if (!space) return null;

  const [listingCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(listingsTable)
    .where(and(eq(listingsTable.spaceSlug, slug), eq(listingsTable.status, "active")));

  const meta: PageMeta = {
    title: `${space.name} — AI Tools & Resources`,
    description: space.description.slice(0, 160),
    canonical: `${BASE_URL}/s/${space.slug}`,
    ogType: "website",
    ogImage: OG_IMAGE,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${BASE_URL}/s/${space.slug}`,
        name: space.name,
        description: space.description,
        url: `${BASE_URL}/s/${space.slug}`,
        numberOfItems: listingCount?.count ?? 0,
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: BASE_URL,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Spaces", item: `${BASE_URL}/browse` },
          { "@type": "ListItem", position: 3, name: space.name, item: `${BASE_URL}/s/${space.slug}` },
        ],
      },
    ],
  };

  apiCache.set(cacheKey, meta, 300);
  return meta;
}

function getHomeMeta(): PageMeta {
  return {
    title: "AIMAPPSTORE — Discover AI Agents, Bots & Tools",
    description: DEFAULT_DESCRIPTION,
    canonical: BASE_URL,
    ogType: "website",
    ogImage: OG_IMAGE,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": BASE_URL,
        name: SITE_NAME,
        url: BASE_URL,
        description: DEFAULT_DESCRIPTION,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${BASE_URL}/browse?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: SITE_NAME,
        url: BASE_URL,
        logo: `${BASE_URL}/favicon.svg`,
        description: DEFAULT_DESCRIPTION,
      },
    ],
  };
}

function getBrowseMeta(): PageMeta {
  return {
    title: "Browse AI Tools & Agents",
    description:
      "Browse and discover AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants. Filter by category, price, and popularity.",
    canonical: `${BASE_URL}/browse`,
    ogType: "website",
    ogImage: OG_IMAGE,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${BASE_URL}/browse`,
        name: "Browse AI Tools & Agents",
        description:
          "Browse and discover AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants.",
        url: `${BASE_URL}/browse`,
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: BASE_URL,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Browse", item: `${BASE_URL}/browse` },
        ],
      },
    ],
  };
}

function getGlossaryIndexMeta(): PageMeta {
  return {
    title: "AI Glossary — Key Terms & Definitions",
    description:
      "Comprehensive glossary of AI, machine learning, and bot terminology. Learn the language of AI agents, LLMs, and automation.",
    canonical: `${BASE_URL}/glossary`,
    ogType: "website",
    ogImage: OG_IMAGE,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "DefinedTermSet",
        "@id": `${BASE_URL}/glossary`,
        name: "AIMAPPSTORE AI Glossary",
        description:
          "Comprehensive glossary of AI, machine learning, and bot terminology.",
        url: `${BASE_URL}/glossary`,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Glossary", item: `${BASE_URL}/glossary` },
        ],
      },
    ],
  };
}

function getWikiIndexMeta(): PageMeta {
  return {
    title: "AI Wiki — Articles & Guides",
    description:
      "Educational wiki covering AI agents, LLMs, trading bots, prompt engineering, and more. In-depth articles for every skill level.",
    canonical: `${BASE_URL}/wiki`,
    ogType: "website",
    ogImage: OG_IMAGE,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${BASE_URL}/wiki`,
        name: "AIMAPPSTORE AI Wiki",
        description:
          "Educational wiki covering AI agents, LLMs, trading bots, prompt engineering, and more.",
        url: `${BASE_URL}/wiki`,
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: BASE_URL,
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Wiki", item: `${BASE_URL}/wiki` },
        ],
      },
    ],
  };
}

const ROUTE_PATTERNS: Array<{
  pattern: RegExp;
  handler: (match: RegExpMatchArray) => Promise<PageMeta | null> | PageMeta;
}> = [
  { pattern: /^\/listing\/(\d+)$/, handler: (m) => getListingMeta(m[1]) },
  { pattern: /^\/wiki\/([a-z0-9-]+)$/, handler: (m) => getWikiMeta(m[1]) },
  { pattern: /^\/glossary\/([a-z0-9-]+)$/, handler: (m) => getGlossaryMeta(m[1]) },
  { pattern: /^\/s\/([a-z0-9-]+)$/, handler: (m) => getSpaceMeta(m[1]) },
  { pattern: /^\/$/, handler: () => getHomeMeta() },
  { pattern: /^\/browse$/, handler: () => getBrowseMeta() },
  { pattern: /^\/glossary$/, handler: () => getGlossaryIndexMeta() },
  { pattern: /^\/wiki$/, handler: () => getWikiIndexMeta() },
];

export async function botSeoMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.path.startsWith("/api") || req.path.startsWith("/.well-known")) {
    return next();
  }

  const ua = req.headers["user-agent"];
  if (!isBot(ua)) {
    return next();
  }

  const path = req.path;

  for (const route of ROUTE_PATTERNS) {
    const match = path.match(route.pattern);
    if (match) {
      try {
        const meta = await route.handler(match);
        if (meta) {
          res.set("Content-Type", "text/html; charset=utf-8");
          res.set("Cache-Control", "public, max-age=300");
          res.set("X-Robots-Tag", "index, follow");
          return void res.send(renderBotHtml(meta));
        }
      } catch {
        return next();
      }
    }
  }

  return next();
}
