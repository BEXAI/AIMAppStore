import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { categoriesTable, listingsTable, starsTable, sellersTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();

router.get("/stats/platform", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("stats:platform");
    if (cached) {
      res.set("Cache-Control", "public, max-age=300");
      return void res.json(cached);
    }

    const [listingCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"));

    const [sellerCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(sellersTable);

    const [starCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(starsTable);

    const categories = await db.select().from(categoriesTable);

    const counts = await db
      .select({
        categorySlug: listingsTable.categorySlug,
        count: sql<number>`count(*)::int`,
      })
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"))
      .groupBy(listingsTable.categorySlug);

    const countMap = new Map(counts.map((c) => [c.categorySlug, c.count]));

    const categoryCounts = categories.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      count: countMap.get(cat.slug) ?? 0,
    }));

    const result = {
      totalListings: listingCount.count,
      totalSellers: sellerCount.count,
      totalStars: starCount.count,
      categoryCounts,
    };

    apiCache.set("stats:platform", result, 300);
    res.set("Cache-Control", "public, max-age=300");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching platform stats");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
