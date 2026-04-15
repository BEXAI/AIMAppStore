import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { listingsTable, wikiArticlesTable, spacesTable, glossaryTermsTable, categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();
const BASE_URL = "https://aimappstore.com";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface SitemapUrl {
  loc: string;
  lastmod: string;
  priority: string;
  changefreq: string;
  images?: Array<{ loc: string; title?: string }>;
}

function buildUrlsetXml(urls: SitemapUrl[]): string {
  const hasImages = urls.some((u) => u.images && u.images.length > 0);
  const imageNs = hasImages ? '\n  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${imageNs}>
${urls.map((u) => {
  let entry = `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>`;
  if (u.images) {
    for (const img of u.images) {
      entry += `\n    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>${img.title ? `\n      <image:title>${img.title}</image:title>` : ""}
    </image:image>`;
    }
  }
  entry += "\n  </url>";
  return entry;
}).join("\n")}
</urlset>`;
}

router.get("/sitemap.xml", async (_req, res) => {
  try {
    const now = new Date().toISOString().split("T")[0];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/api/sitemap-static.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/api/sitemap-listings.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/api/sitemap-wiki.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/api/sitemap-glossary.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/api/sitemap-spaces.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/api/sitemap-categories.xml</loc>
    <lastmod>${now}</lastmod>
  </sitemap>
</sitemapindex>`;

    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(xml);
  } catch (err) {
    _req.log.error({ err }, "Error generating sitemap index");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sitemap-static.xml", async (_req, res) => {
  try {
    const now = new Date().toISOString().split("T")[0];
    const urls: SitemapUrl[] = [
      { loc: BASE_URL, lastmod: now, priority: "1.0", changefreq: "daily" },
      { loc: `${BASE_URL}/browse`, lastmod: now, priority: "0.9", changefreq: "daily" },
      { loc: `${BASE_URL}/wiki`, lastmod: now, priority: "0.9", changefreq: "daily" },
      { loc: `${BASE_URL}/glossary`, lastmod: now, priority: "0.8", changefreq: "weekly" },
      { loc: `${BASE_URL}/roadmap`, lastmod: now, priority: "0.4", changefreq: "monthly" },
      { loc: `${BASE_URL}/sources`, lastmod: now, priority: "0.4", changefreq: "monthly" },
    ];

    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(buildUrlsetXml(urls));
  } catch (err) {
    _req.log.error({ err }, "Error generating static sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sitemap-listings.xml", async (req, res) => {
  try {
    const cached = apiCache.get<string>("sitemap:listings");
    if (cached) {
      res.set("Cache-Control", "public, max-age=3600");
      return void res.type("application/xml").send(cached);
    }

    const listings = await db
      .select({
        id: listingsTable.id,
        slug: listingsTable.slug,
        title: listingsTable.title,
        updatedAt: listingsTable.updatedAt,
        imageUrl: listingsTable.imageUrl,
        screenshots: listingsTable.screenshots,
      })
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"));

    const urls: SitemapUrl[] = listings.map((listing) => {
      const images: Array<{ loc: string; title?: string }> = [];
      if (listing.imageUrl) {
        images.push({ loc: listing.imageUrl, title: escapeXml(listing.title) });
      }
      if (listing.screenshots) {
        for (const ss of listing.screenshots) {
          images.push({ loc: ss, title: `${escapeXml(listing.title)} screenshot` });
        }
      }
      return {
        loc: `${BASE_URL}/listing/${listing.id}`,
        lastmod: listing.updatedAt.toISOString().split("T")[0],
        priority: "0.7",
        changefreq: "weekly",
        images: images.length > 0 ? images : undefined,
      };
    });

    const xml = buildUrlsetXml(urls);
    apiCache.set("sitemap:listings", xml, 3600);
    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating listings sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sitemap-wiki.xml", async (req, res) => {
  try {
    const cached = apiCache.get<string>("sitemap:wiki");
    if (cached) {
      res.set("Cache-Control", "public, max-age=3600");
      return void res.type("application/xml").send(cached);
    }

    const articles = await db
      .select({ slug: wikiArticlesTable.slug, updatedAt: wikiArticlesTable.updatedAt })
      .from(wikiArticlesTable);

    const urls: SitemapUrl[] = articles.map((article) => ({
      loc: `${BASE_URL}/wiki/${escapeXml(article.slug)}`,
      lastmod: article.updatedAt.toISOString().split("T")[0],
      priority: "0.7",
      changefreq: "weekly",
    }));

    const xml = buildUrlsetXml(urls);
    apiCache.set("sitemap:wiki", xml, 3600);
    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating wiki sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sitemap-glossary.xml", async (req, res) => {
  try {
    const cached = apiCache.get<string>("sitemap:glossary");
    if (cached) {
      res.set("Cache-Control", "public, max-age=3600");
      return void res.type("application/xml").send(cached);
    }

    const terms = await db
      .select({ slug: glossaryTermsTable.slug, updatedAt: glossaryTermsTable.updatedAt })
      .from(glossaryTermsTable);

    const urls: SitemapUrl[] = terms.map((term) => ({
      loc: `${BASE_URL}/glossary/${escapeXml(term.slug)}`,
      lastmod: term.updatedAt.toISOString().split("T")[0],
      priority: "0.5",
      changefreq: "monthly",
    }));

    const xml = buildUrlsetXml(urls);
    apiCache.set("sitemap:glossary", xml, 3600);
    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating glossary sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sitemap-spaces.xml", async (req, res) => {
  try {
    const cached = apiCache.get<string>("sitemap:spaces");
    if (cached) {
      res.set("Cache-Control", "public, max-age=3600");
      return void res.type("application/xml").send(cached);
    }

    const spaces = await db
      .select({ slug: spacesTable.slug, updatedAt: spacesTable.updatedAt })
      .from(spacesTable);

    const urls: SitemapUrl[] = spaces.map((space) => ({
      loc: `${BASE_URL}/s/${escapeXml(space.slug)}`,
      lastmod: space.updatedAt.toISOString().split("T")[0],
      priority: "0.8",
      changefreq: "daily",
    }));

    const xml = buildUrlsetXml(urls);
    apiCache.set("sitemap:spaces", xml, 3600);
    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating spaces sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/sitemap-categories.xml", async (req, res) => {
  try {
    const cached = apiCache.get<string>("sitemap:categories");
    if (cached) {
      res.set("Cache-Control", "public, max-age=3600");
      return void res.type("application/xml").send(cached);
    }

    const categories = await db
      .select({ slug: categoriesTable.slug })
      .from(categoriesTable);

    const now = new Date().toISOString().split("T")[0];
    const urls: SitemapUrl[] = categories.map((cat) => ({
      loc: `${BASE_URL}/browse?category=${escapeXml(cat.slug)}`,
      lastmod: now,
      priority: "0.6",
      changefreq: "weekly",
    }));

    const xml = buildUrlsetXml(urls);
    apiCache.set("sitemap:categories", xml, 3600);
    res.set("Cache-Control", "public, max-age=3600");
    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating categories sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
