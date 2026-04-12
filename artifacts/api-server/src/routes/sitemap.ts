import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { listingsTable, wikiArticlesTable, spacesTable, glossaryTermsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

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

router.get("/sitemap.xml", async (req, res) => {
  try {
    const baseUrl = "https://aimappstore.com";

    const [spaces, listings, articles, glossary] = await Promise.all([
      db.select({ slug: spacesTable.slug, updatedAt: spacesTable.updatedAt }).from(spacesTable),
      db.select({
        id: listingsTable.id,
        slug: listingsTable.slug,
        title: listingsTable.title,
        updatedAt: listingsTable.updatedAt,
        imageUrl: listingsTable.imageUrl,
        screenshots: listingsTable.screenshots,
      }).from(listingsTable).where(eq(listingsTable.status, "active")),
      db.select({ slug: wikiArticlesTable.slug, updatedAt: wikiArticlesTable.updatedAt }).from(wikiArticlesTable),
      db.select({ slug: glossaryTermsTable.slug, updatedAt: glossaryTermsTable.updatedAt }).from(glossaryTermsTable),
    ]);

    const urls: SitemapUrl[] = [];

    urls.push({ loc: baseUrl, lastmod: new Date().toISOString().split("T")[0], priority: "1.0", changefreq: "daily" });
    urls.push({ loc: `${baseUrl}/browse`, lastmod: new Date().toISOString().split("T")[0], priority: "0.9", changefreq: "daily" });
    urls.push({ loc: `${baseUrl}/wiki`, lastmod: new Date().toISOString().split("T")[0], priority: "0.9", changefreq: "daily" });
    urls.push({ loc: `${baseUrl}/glossary`, lastmod: new Date().toISOString().split("T")[0], priority: "0.8", changefreq: "weekly" });

    for (const space of spaces) {
      urls.push({ loc: `${baseUrl}/s/${escapeXml(space.slug)}`, lastmod: space.updatedAt.toISOString().split("T")[0], priority: "0.8", changefreq: "daily" });
    }

    for (const listing of listings) {
      const images: Array<{ loc: string; title?: string }> = [];
      if (listing.imageUrl) {
        images.push({ loc: listing.imageUrl, title: escapeXml(listing.title) });
      }
      if (listing.screenshots) {
        for (const ss of listing.screenshots) {
          images.push({ loc: ss, title: `${escapeXml(listing.title)} screenshot` });
        }
      }
      urls.push({
        loc: `${baseUrl}/listing/${listing.id}`,
        lastmod: listing.updatedAt.toISOString().split("T")[0],
        priority: "0.7",
        changefreq: "weekly",
        images: images.length > 0 ? images : undefined,
      });
    }

    for (const article of articles) {
      urls.push({ loc: `${baseUrl}/wiki/${escapeXml(article.slug)}`, lastmod: article.updatedAt.toISOString().split("T")[0], priority: "0.7", changefreq: "weekly" });
    }

    for (const term of glossary) {
      urls.push({ loc: `${baseUrl}/glossary/${escapeXml(term.slug)}`, lastmod: term.updatedAt.toISOString().split("T")[0], priority: "0.5", changefreq: "monthly" });
    }

    const hasImages = urls.some((u) => u.images && u.images.length > 0);
    const imageNs = hasImages ? '\n  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"' : "";

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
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

    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
