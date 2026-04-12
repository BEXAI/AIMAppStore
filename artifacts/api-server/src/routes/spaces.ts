import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { spacesTable, listingsTable, wikiArticlesTable } from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();

router.get("/spaces", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("spaces:list");
    if (cached) {
      res.set("Cache-Control", "public, max-age=300");
      return void res.json(cached);
    }

    const spaces = await db.select().from(spacesTable).orderBy(desc(spacesTable.listingCount));

    apiCache.set("spaces:list", spaces, 300);
    res.set("Cache-Control", "public, max-age=300");
    return void res.json(spaces);
  } catch (err) {
    req.log.error({ err }, "Error fetching spaces");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/spaces/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const [space] = await db
      .select()
      .from(spacesTable)
      .where(eq(spacesTable.slug, slug))
      .limit(1);

    if (!space) {
      return res.status(404).json({ error: "Space not found" });
    }

    const [listingCountResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(listingsTable)
      .where(and(eq(listingsTable.spaceSlug, slug), eq(listingsTable.status, "active")));

    const [wikiCountResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(wikiArticlesTable)
      .where(eq(wikiArticlesTable.spaceSlug, slug));

    return void res.json({
      ...space,
      listingCount: listingCountResult?.count ?? 0,
      wikiCount: wikiCountResult?.count ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching space");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/spaces", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { name, slug, description, icon, color, sidebarContent } = req.body;

    if (!name || !slug || !description) {
      return res.status(400).json({ error: "name, slug, and description are required" });
    }

    const [existing] = await db.select().from(spacesTable).where(eq(spacesTable.slug, slug)).limit(1);
    if (existing) {
      return res.status(409).json({ error: "Space with this slug already exists" });
    }

    const [space] = await db.insert(spacesTable).values({
      name,
      slug,
      description,
      icon: icon ?? "Hash",
      color: color ?? null,
      sidebarContent: sidebarContent ?? null,
      createdBy: userId,
      isDefault: false,
    }).returning();

    apiCache.invalidate("spaces:list");
    return void res.status(201).json(space);
  } catch (err) {
    req.log.error({ err }, "Error creating space");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
