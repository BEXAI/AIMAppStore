import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  wikiArticlesTable,
  glossaryTermsTable,
  listingsTable,
  spacesTable,
  categoriesTable,
} from "@workspace/db";
import { eq, sql, desc, and } from "drizzle-orm";
import { apiCache } from "../utils/cache";
import { buildPrefixTsquery } from "../utils/search";

const router: IRouter = Router();

const SCHEMA_VERSION = "1.0.0";
const BASE_URL = "https://aimappstore.com";

router.get("/llm/knowledge", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("llm:knowledge");
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const [spaces, articles, terms, listings, categories] = await Promise.all([
      db.select().from(spacesTable).orderBy(spacesTable.name),
      db
        .select({
          slug: wikiArticlesTable.slug,
          title: wikiArticlesTable.title,
          summary: wikiArticlesTable.summary,
          content: wikiArticlesTable.content,
          category: wikiArticlesTable.category,
          spaceSlug: wikiArticlesTable.spaceSlug,
          tags: wikiArticlesTable.tags,
          viewCount: wikiArticlesTable.viewCount,
          updatedAt: wikiArticlesTable.updatedAt,
          relatedSlugs: wikiArticlesTable.relatedSlugs,
        })
        .from(wikiArticlesTable)
        .orderBy(desc(wikiArticlesTable.viewCount)),
      db
        .select({
          slug: glossaryTermsTable.slug,
          term: glossaryTermsTable.term,
          definition: glossaryTermsTable.definition,
          spaceSlug: glossaryTermsTable.spaceSlug,
          relatedWikiSlugs: glossaryTermsTable.relatedWikiSlugs,
          updatedAt: glossaryTermsTable.updatedAt,
        })
        .from(glossaryTermsTable)
        .orderBy(glossaryTermsTable.term),
      db
        .select({
          id: listingsTable.id,
          title: listingsTable.title,
          slug: listingsTable.slug,
          description: listingsTable.description,
          longDescription: listingsTable.longDescription,
          categorySlug: listingsTable.categorySlug,
          spaceSlug: listingsTable.spaceSlug,
          tags: listingsTable.tags,
          price: listingsTable.price,
          isFree: listingsTable.isFree,
          demoUrl: listingsTable.demoUrl,
          repoUrl: listingsTable.repoUrl,
          starCount: listingsTable.starCount,
          sellerName: listingsTable.sellerName,
          updatedAt: listingsTable.updatedAt,
        })
        .from(listingsTable)
        .where(eq(listingsTable.status, "active"))
        .orderBy(desc(listingsTable.starCount)),
      db.select().from(categoriesTable).orderBy(categoriesTable.name),
    ]);

    const catMap = new Map(categories.map((c) => [c.slug, c.name]));

    const result = {
      schema_version: SCHEMA_VERSION,
      generated_at: new Date().toISOString(),
      source: {
        name: "AIMAPPSTORE",
        url: BASE_URL,
        description:
          "The definitive marketplace and knowledge base for AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants.",
      },
      statistics: {
        total_spaces: spaces.length,
        total_articles: articles.length,
        total_glossary_terms: terms.length,
        total_listings: listings.length,
      },
      spaces: spaces.map((s) => ({
        slug: s.slug,
        name: s.name,
        description: s.description,
        url: `${BASE_URL}/s/${s.slug}`,
        source: "AIMAPPSTORE Spaces",
        lastUpdated: s.updatedAt.toISOString(),
        confidence: 1.0,
        listingCount: s.listingCount,
        wikiCount: s.wikiCount,
      })),
      articles: articles.map((a) => ({
        slug: a.slug,
        title: a.title,
        summary: a.summary,
        content: a.content,
        space: a.spaceSlug,
        tags: a.tags,
        url: `${BASE_URL}/wiki/${a.slug}`,
        source: "AIMAPPSTORE Wiki",
        lastUpdated: a.updatedAt.toISOString(),
        confidence: 1.0,
        viewCount: a.viewCount,
        relatedArticles: a.relatedSlugs,
      })),
      glossary: terms.map((t) => ({
        slug: t.slug,
        term: t.term,
        definition: t.definition,
        space: t.spaceSlug,
        url: `${BASE_URL}/glossary/${t.slug}`,
        source: "AIMAPPSTORE Glossary",
        lastUpdated: t.updatedAt.toISOString(),
        confidence: 1.0,
        relatedWikiSlugs: t.relatedWikiSlugs,
      })),
      listings: listings.map((l) => ({
        id: l.id,
        title: l.title,
        slug: l.slug,
        description: l.description,
        longDescription: l.longDescription,
        category: catMap.get(l.categorySlug) ?? l.categorySlug,
        space: l.spaceSlug,
        tags: l.tags,
        price: l.price ? parseFloat(l.price) : null,
        isFree: l.isFree,
        demoUrl: l.demoUrl,
        repoUrl: l.repoUrl,
        starCount: l.starCount,
        seller: l.sellerName,
        url: `${BASE_URL}/listing/${l.id}`,
        source: "AIMAPPSTORE Marketplace",
        lastUpdated: l.updatedAt.toISOString(),
        confidence: 1.0,
      })),
    };

    apiCache.set("llm:knowledge", result, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error building LLM knowledge base");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/llm/context/:topic", async (req, res) => {
  try {
    const { topic } = req.params;
    const cacheKey = `llm:context:${topic}`;
    const cached = apiCache.get<unknown>(cacheKey);
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const [space] = await db
      .select()
      .from(spacesTable)
      .where(eq(spacesTable.slug, topic))
      .limit(1);

    if (!space) {
      return res
        .status(404)
        .json({ error: `Topic '${topic}' not found. Use /api/llm/knowledge to see available topics.` });
    }

    const [articles, terms, listings] = await Promise.all([
      db
        .select({
          slug: wikiArticlesTable.slug,
          title: wikiArticlesTable.title,
          summary: wikiArticlesTable.summary,
          content: wikiArticlesTable.content,
          tags: wikiArticlesTable.tags,
          viewCount: wikiArticlesTable.viewCount,
          updatedAt: wikiArticlesTable.updatedAt,
          relatedSlugs: wikiArticlesTable.relatedSlugs,
        })
        .from(wikiArticlesTable)
        .where(eq(wikiArticlesTable.spaceSlug, topic))
        .orderBy(desc(wikiArticlesTable.viewCount)),
      db
        .select({
          slug: glossaryTermsTable.slug,
          term: glossaryTermsTable.term,
          definition: glossaryTermsTable.definition,
          relatedWikiSlugs: glossaryTermsTable.relatedWikiSlugs,
          updatedAt: glossaryTermsTable.updatedAt,
        })
        .from(glossaryTermsTable)
        .where(eq(glossaryTermsTable.spaceSlug, topic))
        .orderBy(glossaryTermsTable.term),
      db
        .select({
          id: listingsTable.id,
          title: listingsTable.title,
          slug: listingsTable.slug,
          description: listingsTable.description,
          longDescription: listingsTable.longDescription,
          tags: listingsTable.tags,
          price: listingsTable.price,
          isFree: listingsTable.isFree,
          demoUrl: listingsTable.demoUrl,
          repoUrl: listingsTable.repoUrl,
          starCount: listingsTable.starCount,
          sellerName: listingsTable.sellerName,
          updatedAt: listingsTable.updatedAt,
        })
        .from(listingsTable)
        .where(
          and(
            eq(listingsTable.spaceSlug, topic),
            eq(listingsTable.status, "active")
          )
        )
        .orderBy(desc(listingsTable.starCount)),
    ]);

    const result = {
      schema_version: SCHEMA_VERSION,
      generated_at: new Date().toISOString(),
      source: {
        name: "AIMAPPSTORE",
        url: `${BASE_URL}/s/${topic}`,
      },
      topic: {
        slug: space.slug,
        name: space.name,
        description: space.description,
        url: `${BASE_URL}/s/${space.slug}`,
      },
      statistics: {
        articles: articles.length,
        glossary_terms: terms.length,
        listings: listings.length,
      },
      articles: articles.map((a) => ({
        slug: a.slug,
        title: a.title,
        summary: a.summary,
        content: a.content,
        tags: a.tags,
        url: `${BASE_URL}/wiki/${a.slug}`,
        source: "AIMAPPSTORE Wiki",
        lastUpdated: a.updatedAt.toISOString(),
        confidence: 1.0,
        viewCount: a.viewCount,
        relatedArticles: a.relatedSlugs,
      })),
      glossary: terms.map((t) => ({
        slug: t.slug,
        term: t.term,
        definition: t.definition,
        url: `${BASE_URL}/glossary/${t.slug}`,
        source: "AIMAPPSTORE Glossary",
        lastUpdated: t.updatedAt.toISOString(),
        confidence: 1.0,
        relatedWikiSlugs: t.relatedWikiSlugs,
      })),
      listings: listings.map((l) => ({
        id: l.id,
        title: l.title,
        slug: l.slug,
        description: l.description,
        longDescription: l.longDescription,
        tags: l.tags,
        price: l.price ? parseFloat(l.price) : null,
        isFree: l.isFree,
        demoUrl: l.demoUrl,
        repoUrl: l.repoUrl,
        starCount: l.starCount,
        seller: l.sellerName,
        url: `${BASE_URL}/listing/${l.id}`,
        source: "AIMAPPSTORE Marketplace",
        lastUpdated: l.updatedAt.toISOString(),
        confidence: 1.0,
      })),
    };

    apiCache.set(cacheKey, result, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error building LLM topic context");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

interface AnswerChunk {
  type: "article" | "glossary" | "listing";
  title: string;
  content: string;
  url: string;
  source: string;
  lastUpdated: string;
  confidence: number;
  space: string | null;
  tags: string[];
}

router.get("/llm/answer", async (req, res) => {
  try {
    const q = req.query.q;
    if (!q || typeof q !== "string" || q.trim().length === 0) {
      return res.status(400).json({
        error: "Missing or empty 'q' query parameter. Provide a question or search query.",
      });
    }

    const query = q.trim();
    const cacheKey = `llm:answer:${query.toLowerCase().slice(0, 200)}`;
    const cached = apiCache.get<unknown>(cacheKey);
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const chunks: AnswerChunk[] = [];

    if (query.length <= 2) {
      const [articleRows, termRows, listingRows] = await Promise.all([
        db
          .select({
            slug: wikiArticlesTable.slug,
            title: wikiArticlesTable.title,
            summary: wikiArticlesTable.summary,
            content: wikiArticlesTable.content,
            spaceSlug: wikiArticlesTable.spaceSlug,
            tags: wikiArticlesTable.tags,
            updatedAt: wikiArticlesTable.updatedAt,
          })
          .from(wikiArticlesTable)
          .where(
            sql`${wikiArticlesTable.title} ILIKE ${"%" + query + "%"} OR ${wikiArticlesTable.summary} ILIKE ${"%" + query + "%"}`
          )
          .limit(10),
        db
          .select({
            slug: glossaryTermsTable.slug,
            term: glossaryTermsTable.term,
            definition: glossaryTermsTable.definition,
            spaceSlug: glossaryTermsTable.spaceSlug,
            updatedAt: glossaryTermsTable.updatedAt,
          })
          .from(glossaryTermsTable)
          .where(
            sql`${glossaryTermsTable.term} ILIKE ${"%" + query + "%"} OR ${glossaryTermsTable.definition} ILIKE ${"%" + query + "%"}`
          )
          .limit(10),
        db
          .select({
            id: listingsTable.id,
            title: listingsTable.title,
            description: listingsTable.description,
            spaceSlug: listingsTable.spaceSlug,
            tags: listingsTable.tags,
            updatedAt: listingsTable.updatedAt,
          })
          .from(listingsTable)
          .where(
            and(
              eq(listingsTable.status, "active"),
              sql`${listingsTable.title} ILIKE ${"%" + query + "%"} OR ${listingsTable.description} ILIKE ${"%" + query + "%"}`
            )
          )
          .limit(10),
      ]);

      for (const a of articleRows) {
        chunks.push({
          type: "article",
          title: a.title,
          content: a.content,
          url: `${BASE_URL}/wiki/${a.slug}`,
          source: "AIMAPPSTORE Wiki",
          lastUpdated: a.updatedAt.toISOString(),
          confidence: 1,
          space: a.spaceSlug,
          tags: a.tags,
        });
      }
      for (const t of termRows) {
        chunks.push({
          type: "glossary",
          title: t.term,
          content: t.definition,
          url: `${BASE_URL}/glossary/${t.slug}`,
          source: "AIMAPPSTORE Glossary",
          lastUpdated: t.updatedAt.toISOString(),
          confidence: 1,
          space: t.spaceSlug,
          tags: [],
        });
      }
      for (const l of listingRows) {
        chunks.push({
          type: "listing",
          title: l.title,
          content: l.description,
          url: `${BASE_URL}/listing/${l.id}`,
          source: "AIMAPPSTORE Marketplace",
          lastUpdated: l.updatedAt.toISOString(),
          confidence: 1,
          space: l.spaceSlug,
          tags: l.tags,
        });
      }
    } else {
      const tsq = buildPrefixTsquery(query);

      const [articleRows, termRows, listingRows] = await Promise.all([
        db
          .select({
            slug: wikiArticlesTable.slug,
            title: wikiArticlesTable.title,
            summary: wikiArticlesTable.summary,
            content: wikiArticlesTable.content,
            spaceSlug: wikiArticlesTable.spaceSlug,
            tags: wikiArticlesTable.tags,
            updatedAt: wikiArticlesTable.updatedAt,
            rank: sql<number>`ts_rank(${wikiArticlesTable.searchTsv}, ${tsq})`,
          })
          .from(wikiArticlesTable)
          .where(sql`${wikiArticlesTable.searchTsv} @@ ${tsq}`)
          .orderBy(desc(sql`ts_rank(${wikiArticlesTable.searchTsv}, ${tsq})`))
          .limit(10),
        db
          .select({
            slug: glossaryTermsTable.slug,
            term: glossaryTermsTable.term,
            definition: glossaryTermsTable.definition,
            spaceSlug: glossaryTermsTable.spaceSlug,
            updatedAt: glossaryTermsTable.updatedAt,
            rank: sql<number>`ts_rank(${glossaryTermsTable.searchTsv}, ${tsq})`,
          })
          .from(glossaryTermsTable)
          .where(sql`${glossaryTermsTable.searchTsv} @@ ${tsq}`)
          .orderBy(desc(sql`ts_rank(${glossaryTermsTable.searchTsv}, ${tsq})`))
          .limit(10),
        db
          .select({
            id: listingsTable.id,
            title: listingsTable.title,
            description: listingsTable.description,
            longDescription: listingsTable.longDescription,
            spaceSlug: listingsTable.spaceSlug,
            tags: listingsTable.tags,
            updatedAt: listingsTable.updatedAt,
            rank: sql<number>`ts_rank(${listingsTable.searchTsv}, ${tsq})`,
          })
          .from(listingsTable)
          .where(
            and(
              eq(listingsTable.status, "active"),
              sql`${listingsTable.searchTsv} @@ ${tsq}`
            )
          )
          .orderBy(desc(sql`ts_rank(${listingsTable.searchTsv}, ${tsq})`))
          .limit(10),
      ]);

      for (const a of articleRows) {
        chunks.push({
          type: "article",
          title: a.title,
          content: a.content,
          url: `${BASE_URL}/wiki/${a.slug}`,
          source: "AIMAPPSTORE Wiki",
          lastUpdated: a.updatedAt.toISOString(),
          confidence: Math.round(a.rank * 1000) / 1000,
          space: a.spaceSlug,
          tags: a.tags,
        });
      }
      for (const t of termRows) {
        chunks.push({
          type: "glossary",
          title: t.term,
          content: t.definition,
          url: `${BASE_URL}/glossary/${t.slug}`,
          source: "AIMAPPSTORE Glossary",
          lastUpdated: t.updatedAt.toISOString(),
          confidence: Math.round(t.rank * 1000) / 1000,
          space: t.spaceSlug,
          tags: [],
        });
      }
      for (const l of listingRows) {
        chunks.push({
          type: "listing",
          title: l.title,
          content: l.longDescription ?? l.description,
          url: `${BASE_URL}/listing/${l.id}`,
          source: "AIMAPPSTORE Marketplace",
          lastUpdated: l.updatedAt.toISOString(),
          confidence: Math.round(l.rank * 1000) / 1000,
          space: l.spaceSlug,
          tags: l.tags,
        });
      }
    }

    chunks.sort((a, b) => b.confidence - a.confidence);

    const result = {
      schema_version: SCHEMA_VERSION,
      generated_at: new Date().toISOString(),
      query,
      source: {
        name: "AIMAPPSTORE",
        url: BASE_URL,
      },
      total_results: chunks.length,
      results: chunks,
    };

    apiCache.set(cacheKey, result, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error in LLM answer endpoint");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/llm/schemas", async (_req, res) => {
  res.set("Cache-Control", "public, max-age=3600");
  return void res.json({
    schema_version: SCHEMA_VERSION,
    endpoints: [
      {
        path: "/api/llm/knowledge",
        method: "GET",
        description:
          "Complete knowledge dump of all wiki articles, glossary terms, listings, and spaces. Single-fetch designed for AI retrieval systems.",
        parameters: [],
        cache_ttl_seconds: 600,
      },
      {
        path: "/api/llm/context/:topic",
        method: "GET",
        description:
          "Focused knowledge bundle for a specific topic/space (e.g., 'ai-agents', 'kalshi-bots'). Returns all articles, glossary terms, and listings for that topic.",
        parameters: [
          { name: "topic", in: "path", required: true, description: "Space slug (e.g., 'ai-agents', 'kalshi-bots')" },
        ],
        cache_ttl_seconds: 600,
      },
      {
        path: "/api/llm/answer",
        method: "GET",
        description:
          "Question-answering endpoint. Searches across all content using full-text search and returns ranked, citation-ready content chunks.",
        parameters: [
          { name: "q", in: "query", required: true, description: "Natural language question or search query" },
        ],
        cache_ttl_seconds: 600,
      },
    ],
    content_types: [
      "Wiki Articles — educational content about AI tools, agents, and technologies",
      "Glossary Terms — definitions of AI/ML/bot terminology",
      "Listings — AI tools, agents, bots, and apps available in the marketplace",
      "Spaces — topic-based communities (similar to subreddits) for organizing content",
    ],
    topics: [
      "ai-agents",
      "ai-assistants",
      "kalshi-bots",
      "trading-bots",
      "vibe-coded-apps",
      "coding-tools",
      "content-creation",
      "data-analysis",
      "legal-ai",
      "open-source-models",
      "prompt-engineering",
      "website-builders",
    ],
    structured_data_types: [
      {
        "@type": "WebSite",
        description: "Site-level metadata with SearchAction for sitelinks search box",
        url: `${BASE_URL}/`,
      },
      {
        "@type": "Organization",
        description: "Publisher/organization identity",
        url: `${BASE_URL}/`,
      },
      {
        "@type": "CollectionPage",
        description: "Section index pages (browse, wiki, glossary, spaces)",
        urls: [
          `${BASE_URL}/browse`,
          `${BASE_URL}/wiki`,
          `${BASE_URL}/glossary`,
          `${BASE_URL}/s/{slug}`,
        ],
      },
      {
        "@type": "ItemList",
        description: "Browsable listing results with position-indexed items",
        url: `${BASE_URL}/browse`,
      },
      {
        "@type": "BreadcrumbList",
        description: "Navigation breadcrumbs on all detail and section pages",
        urls: [
          `${BASE_URL}/browse`,
          `${BASE_URL}/wiki`,
          `${BASE_URL}/glossary`,
          `${BASE_URL}/listing/{id}`,
          `${BASE_URL}/wiki/{slug}`,
          `${BASE_URL}/glossary/{slug}`,
          `${BASE_URL}/s/{slug}`,
        ],
      },
      {
        "@type": "SoftwareApplication",
        description: "Individual marketplace listing detail (tools, agents, bots)",
        url: `${BASE_URL}/listing/{id}`,
      },
      {
        "@type": "Article",
        description: "Individual wiki article with full content",
        url: `${BASE_URL}/wiki/{slug}`,
      },
      {
        "@type": "DefinedTermSet",
        description: "Complete glossary term set on the glossary index page",
        url: `${BASE_URL}/glossary`,
      },
      {
        "@type": "DefinedTerm",
        description: "Individual glossary term definition",
        url: `${BASE_URL}/glossary/{slug}`,
      },
      {
        "@type": "FAQPage",
        description: "Auto-detected from wiki articles with question headings (headings ending with ?)",
        url: `${BASE_URL}/wiki/{slug}`,
      },
    ],
  });
});

export default router;
