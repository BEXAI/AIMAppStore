import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  listingsTable,
  wikiArticlesTable,
  spacesTable,
  glossaryTermsTable,
  categoriesTable,
} from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { apiCache } from "../utils/cache";
import https from "https";

const router: IRouter = Router();
const BASE_URL = "https://aimappstore.com";
const INDEXNOW_KEY = "aimappstore-indexnow-key-2024";

router.get("/seo/indexnow-key.txt", (_req, res) => {
  res.type("text/plain").send(INDEXNOW_KEY);
});

router.post("/seo/indexnow", async (req, res) => {
  try {
    const apiKey = req.headers["x-api-key"];
    if (!apiKey || apiKey !== process.env.ADMIN_API_KEY) {
      return void res.status(401).json({ error: "Unauthorized — admin API key required" });
    }

    const { urls } = req.body as { urls?: string[] };

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return void res.status(400).json({ error: "Provide a non-empty 'urls' array" });
    }

    const validUrls = urls.filter((u) => typeof u === "string" && u.startsWith(BASE_URL)).slice(0, 10000);

    if (validUrls.length === 0) {
      return void res.status(400).json({ error: "No valid URLs provided. URLs must start with " + BASE_URL });
    }

    const payload = JSON.stringify({
      host: "aimappstore.com",
      key: INDEXNOW_KEY,
      keyLocation: `${BASE_URL}/api/seo/indexnow-key.txt`,
      urlList: validUrls,
    });

    const engines = [
      { hostname: "api.indexnow.org", path: "/indexnow" },
      { hostname: "www.bing.com", path: "/indexnow" },
      { hostname: "yandex.com", path: "/indexnow" },
    ];

    const results: Array<{ engine: string; status: number | string }> = [];

    await Promise.allSettled(
      engines.map(
        (engine) =>
          new Promise<void>((resolve) => {
            const request = https.request(
              {
                hostname: engine.hostname,
                path: engine.path,
                method: "POST",
                headers: {
                  "Content-Type": "application/json; charset=utf-8",
                  "Content-Length": Buffer.byteLength(payload),
                },
                timeout: 10000,
              },
              (response) => {
                results.push({ engine: engine.hostname, status: response.statusCode ?? "unknown" });
                response.resume();
                resolve();
              }
            );
            request.on("error", (err) => {
              results.push({ engine: engine.hostname, status: `error: ${err.message}` });
              resolve();
            });
            request.on("timeout", () => {
              results.push({ engine: engine.hostname, status: "timeout" });
              request.destroy();
              resolve();
            });
            request.write(payload);
            request.end();
          })
      )
    );

    return void res.json({
      submitted: validUrls.length,
      engines: results,
    });
  } catch (err) {
    req.log.error({ err }, "Error submitting IndexNow");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/seo/indexnow/ping", async (req, res) => {
  try {
    const [listings, articles, terms, spaces] = await Promise.all([
      db
        .select({ id: listingsTable.id })
        .from(listingsTable)
        .where(eq(listingsTable.status, "active"))
        .orderBy(desc(listingsTable.updatedAt))
        .limit(100),
      db
        .select({ slug: wikiArticlesTable.slug })
        .from(wikiArticlesTable)
        .orderBy(desc(wikiArticlesTable.updatedAt))
        .limit(50),
      db
        .select({ slug: glossaryTermsTable.slug })
        .from(glossaryTermsTable)
        .orderBy(desc(glossaryTermsTable.updatedAt))
        .limit(50),
      db
        .select({ slug: spacesTable.slug })
        .from(spacesTable)
        .orderBy(desc(spacesTable.updatedAt))
        .limit(20),
    ]);

    const allUrls = [
      `${BASE_URL}/`,
      `${BASE_URL}/browse`,
      `${BASE_URL}/wiki`,
      `${BASE_URL}/glossary`,
      ...listings.map((l) => `${BASE_URL}/listing/${l.id}`),
      ...articles.map((a) => `${BASE_URL}/wiki/${a.slug}`),
      ...terms.map((t) => `${BASE_URL}/glossary/${t.slug}`),
      ...spaces.map((s) => `${BASE_URL}/s/${s.slug}`),
    ];

    return void res.json({
      total_urls: allUrls.length,
      urls: allUrls,
      instruction: "POST these URLs to /api/seo/indexnow to notify search engines",
    });
  } catch (err) {
    req.log.error({ err }, "Error generating IndexNow ping list");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/seo/validate", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("seo:validate");
    if (cached) {
      res.set("Cache-Control", "public, max-age=300");
      return void res.json(cached);
    }

    const [listings, articles, terms, spaces, categories] = await Promise.all([
      db
        .select({
          id: listingsTable.id,
          title: listingsTable.title,
          slug: listingsTable.slug,
          description: listingsTable.description,
          imageUrl: listingsTable.imageUrl,
          categorySlug: listingsTable.categorySlug,
          spaceSlug: listingsTable.spaceSlug,
        })
        .from(listingsTable)
        .where(eq(listingsTable.status, "active")),
      db
        .select({
          slug: wikiArticlesTable.slug,
          title: wikiArticlesTable.title,
          summary: wikiArticlesTable.summary,
          spaceSlug: wikiArticlesTable.spaceSlug,
        })
        .from(wikiArticlesTable),
      db
        .select({
          slug: glossaryTermsTable.slug,
          term: glossaryTermsTable.term,
          definition: glossaryTermsTable.definition,
          spaceSlug: glossaryTermsTable.spaceSlug,
        })
        .from(glossaryTermsTable),
      db.select({ slug: spacesTable.slug, name: spacesTable.name, description: spacesTable.description }).from(spacesTable),
      db.select({ slug: categoriesTable.slug, name: categoriesTable.name }).from(categoriesTable),
    ]);

    const issues: Array<{ type: string; page: string; url: string; issue: string; severity: "error" | "warning" }> = [];

    for (const listing of listings) {
      const url = `${BASE_URL}/listing/${listing.id}`;
      if (!listing.description || listing.description.length < 50) {
        issues.push({ type: "listing", page: listing.title, url, issue: "Description too short (< 50 chars) for good SEO", severity: "warning" });
      }
      if (!listing.imageUrl) {
        issues.push({ type: "listing", page: listing.title, url, issue: "Missing image — og:image will fall back to default", severity: "warning" });
      }
      if (!listing.categorySlug) {
        issues.push({ type: "listing", page: listing.title, url, issue: "Missing category — structured data incomplete", severity: "warning" });
      }
      if (!listing.spaceSlug) {
        issues.push({ type: "listing", page: listing.title, url, issue: "Missing space — not discoverable in topic context", severity: "warning" });
      }
    }

    for (const article of articles) {
      const url = `${BASE_URL}/wiki/${article.slug}`;
      if (!article.summary || article.summary.length < 50) {
        issues.push({ type: "wiki", page: article.title, url, issue: "Summary too short — meta description will be weak", severity: "warning" });
      }
      if (!article.spaceSlug) {
        issues.push({ type: "wiki", page: article.title, url, issue: "Missing space — not organized in topic context", severity: "warning" });
      }
    }

    for (const term of terms) {
      const url = `${BASE_URL}/glossary/${term.slug}`;
      if (!term.definition || term.definition.length < 30) {
        issues.push({ type: "glossary", page: term.term, url, issue: "Definition too short for meaningful structured data", severity: "warning" });
      }
    }

    const result = {
      generated_at: new Date().toISOString(),
      summary: {
        total_listings: listings.length,
        total_wiki_articles: articles.length,
        total_glossary_terms: terms.length,
        total_spaces: spaces.length,
        total_categories: categories.length,
        total_issues: issues.length,
        errors: issues.filter((i) => i.severity === "error").length,
        warnings: issues.filter((i) => i.severity === "warning").length,
      },
      structured_data_coverage: {
        sitemap_index: `${BASE_URL}/api/sitemap.xml`,
        sub_sitemaps: [
          `${BASE_URL}/api/sitemap-static.xml`,
          `${BASE_URL}/api/sitemap-listings.xml`,
          `${BASE_URL}/api/sitemap-wiki.xml`,
          `${BASE_URL}/api/sitemap-glossary.xml`,
          `${BASE_URL}/api/sitemap-spaces.xml`,
          `${BASE_URL}/api/sitemap-categories.xml`,
        ],
        robots_txt: `${BASE_URL}/robots.txt`,
        llms_txt: `${BASE_URL}/llms.txt`,
        indexnow_key: `${BASE_URL}/api/seo/indexnow-key.txt`,
      },
      pages_with_json_ld: {
        home: { types: ["WebSite", "Organization"], url: `${BASE_URL}/` },
        browse: { types: ["CollectionPage", "ItemList", "BreadcrumbList"], url: `${BASE_URL}/browse` },
        listing_detail: { types: ["SoftwareApplication", "BreadcrumbList"], count: listings.length },
        wiki_index: { types: ["CollectionPage", "BreadcrumbList"], url: `${BASE_URL}/wiki` },
        wiki_detail: { types: ["Article", "BreadcrumbList"], count: articles.length },
        glossary_index: { types: ["DefinedTermSet", "BreadcrumbList"], url: `${BASE_URL}/glossary` },
        glossary_detail: { types: ["DefinedTerm", "BreadcrumbList"], count: terms.length },
        space_detail: { types: ["CollectionPage", "BreadcrumbList"], count: spaces.length },
      },
      issues,
    };

    apiCache.set("seo:validate", result, 300);
    res.set("Cache-Control", "public, max-age=300");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error running SEO validation");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
