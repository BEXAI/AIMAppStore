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

router.get("/sitemap.xml", async (req, res) => {
  try {
    const baseUrl = "https://aimappstore.com";

    const [spaces, listings, articles, glossary] = await Promise.all([
      db.select({ slug: spacesTable.slug, updatedAt: spacesTable.updatedAt }).from(spacesTable),
      db.select({ id: listingsTable.id, slug: listingsTable.slug, updatedAt: listingsTable.updatedAt }).from(listingsTable).where(eq(listingsTable.status, "active")),
      db.select({ slug: wikiArticlesTable.slug, updatedAt: wikiArticlesTable.updatedAt }).from(wikiArticlesTable),
      db.select({ slug: glossaryTermsTable.slug, updatedAt: glossaryTermsTable.updatedAt }).from(glossaryTermsTable),
    ]);

    const urls: Array<{ loc: string; lastmod: string; priority: string; changefreq: string }> = [];

    urls.push({ loc: baseUrl, lastmod: new Date().toISOString().split("T")[0], priority: "1.0", changefreq: "daily" });
    urls.push({ loc: `${baseUrl}/browse`, lastmod: new Date().toISOString().split("T")[0], priority: "0.9", changefreq: "daily" });
    urls.push({ loc: `${baseUrl}/wiki`, lastmod: new Date().toISOString().split("T")[0], priority: "0.9", changefreq: "daily" });
    urls.push({ loc: `${baseUrl}/glossary`, lastmod: new Date().toISOString().split("T")[0], priority: "0.8", changefreq: "weekly" });

    for (const space of spaces) {
      urls.push({ loc: `${baseUrl}/s/${escapeXml(space.slug)}`, lastmod: space.updatedAt.toISOString().split("T")[0], priority: "0.8", changefreq: "daily" });
    }

    for (const listing of listings) {
      urls.push({ loc: `${baseUrl}/listing/${listing.id}`, lastmod: listing.updatedAt.toISOString().split("T")[0], priority: "0.7", changefreq: "weekly" });
    }

    for (const article of articles) {
      urls.push({ loc: `${baseUrl}/wiki/${escapeXml(article.slug)}`, lastmod: article.updatedAt.toISOString().split("T")[0], priority: "0.7", changefreq: "weekly" });
    }

    for (const term of glossary) {
      urls.push({ loc: `${baseUrl}/glossary/${escapeXml(term.slug)}`, lastmod: term.updatedAt.toISOString().split("T")[0], priority: "0.5", changefreq: "monthly" });
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

    res.type("application/xml").send(xml);
  } catch (err) {
    req.log.error({ err }, "Error generating sitemap");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
