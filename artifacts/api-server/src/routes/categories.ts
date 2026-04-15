import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { categoriesTable, listingsTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();

router.get("/categories", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("categories");
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);

    const counts = await db
      .select({
        categorySlug: listingsTable.categorySlug,
        count: sql<number>`count(*)::int`,
      })
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"))
      .groupBy(listingsTable.categorySlug);

    const countMap = new Map(counts.map((c) => [c.categorySlug, c.count]));

    const result = categories.map((cat) => ({
      ...cat,
      count: countMap.get(cat.slug) ?? 0,
    }));

    apiCache.set("categories", result, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching categories");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
