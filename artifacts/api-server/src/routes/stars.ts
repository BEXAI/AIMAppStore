import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { starsTable, listingsTable, categoriesTable, spacesTable } from "@workspace/db";
import { eq, and, sql, inArray } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { ToggleListingStarParams, GetListingStarStatusParams } from "@workspace/api-zod";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();

router.post("/listings/:id/star", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const params = ToggleListingStarParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { id } = params.data;

  try {
    const result = await db.transaction(async (tx) => {
      const [listingExists] = await tx
        .select({ id: listingsTable.id })
        .from(listingsTable)
        .where(eq(listingsTable.id, id))
        .limit(1);

      if (!listingExists) {
        return { notFound: true } as const;
      }

      const [existing] = await tx
        .select()
        .from(starsTable)
        .where(and(eq(starsTable.userClerkId, userId), eq(starsTable.listingId, id)))
        .limit(1);

      if (existing) {
        await tx
          .delete(starsTable)
          .where(and(eq(starsTable.userClerkId, userId), eq(starsTable.listingId, id)));

        const [listing] = await tx
          .update(listingsTable)
          .set({ starCount: sql`GREATEST(${listingsTable.starCount} - 1, 0)` })
          .where(eq(listingsTable.id, id))
          .returning({ starCount: listingsTable.starCount });

        return { starred: false, starCount: listing?.starCount ?? 0 };
      } else {
        await tx.insert(starsTable).values({ userClerkId: userId, userId: req.dbUserId ?? null, listingId: id });

        const [listing] = await tx
          .update(listingsTable)
          .set({ starCount: sql`${listingsTable.starCount} + 1` })
          .where(eq(listingsTable.id, id))
          .returning({ starCount: listingsTable.starCount });

        return { starred: true, starCount: listing?.starCount ?? 0 };
      }
    });

    if ("notFound" in result) {
      return void res.status(404).json({ error: "Listing not found" });
    }

    apiCache.invalidateByPrefix("listings:");
    apiCache.invalidate("stats:platform");

    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error toggling star");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/:id/starred", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;

  const params = GetListingStarStatusParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const { id } = params.data;

  try {
    const [listing] = await db
      .select({ starCount: listingsTable.starCount })
      .from(listingsTable)
      .where(eq(listingsTable.id, id))
      .limit(1);

    if (!listing) {
      return res.status(404).json({ error: "Not found" });
    }

    if (!userId) {
      return res.json({ starred: false, starCount: listing.starCount });
    }

    const [star] = await db
      .select()
      .from(starsTable)
      .where(and(eq(starsTable.userClerkId, userId), eq(starsTable.listingId, id)))
      .limit(1);

    return void res.json({ starred: !!star, starCount: listing.starCount });
  } catch (err) {
    req.log.error({ err }, "Error getting star status");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stars/my", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const stars = await db
      .select({ listingId: starsTable.listingId })
      .from(starsTable)
      .where(eq(starsTable.userClerkId, userId));

    if (stars.length === 0) {
      return res.json([]);
    }

    const listingIds = stars.map((s) => s.listingId);

    const listings = await db
      .select()
      .from(listingsTable)
      .where(inArray(listingsTable.id, listingIds));

    const uniqueCatSlugs = [...new Set(listings.map((l) => l.categorySlug))];
    const categories = uniqueCatSlugs.length > 0
      ? await db.select().from(categoriesTable).where(inArray(categoriesTable.slug, uniqueCatSlugs))
      : [];
    const catMap = new Map(categories.map((c) => [c.slug, c.name]));

    const uniqueSpaceSlugs = [...new Set(listings.map((l) => l.spaceSlug).filter(Boolean))] as string[];
    const spaces = uniqueSpaceSlugs.length > 0
      ? await db.select().from(spacesTable).where(inArray(spacesTable.slug, uniqueSpaceSlugs))
      : [];
    const spaceMap = new Map(spaces.map((s) => [s.slug, s.name]));

    return void res.json(
      listings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: l.spaceSlug && spaceMap.has(l.spaceSlug) ? spaceMap.get(l.spaceSlug)! : catMap.get(l.categorySlug) ?? l.categorySlug,
        space: l.spaceSlug ? { slug: l.spaceSlug, name: spaceMap.get(l.spaceSlug) ?? l.spaceSlug } : null,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Error fetching starred listings");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
