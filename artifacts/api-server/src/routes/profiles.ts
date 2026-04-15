import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sellersTable, listingsTable, starsTable, categoriesTable, spacesTable } from "@workspace/db";
import { eq, sql, inArray } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { GetProfileParams, UpdateProfileParams, UpdateProfileBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/profiles/:clerkUserId", async (req, res) => {
  try {
    const params = GetProfileParams.safeParse({ clerkUserId: req.params.clerkUserId });
    if (!params.success) {
      return res.status(400).json({ error: "Invalid parameters" });
    }
    const { clerkUserId } = params.data;

    let [seller] = await db
      .select()
      .from(sellersTable)
      .where(eq(sellersTable.clerkUserId, clerkUserId))
      .limit(1);

    if (!seller) {
      const listings = await db
        .select()
        .from(listingsTable)
        .where(eq(listingsTable.sellerClerkId, clerkUserId));

      if (listings.length === 0) {
        return res.status(404).json({ error: "Profile not found" });
      }

      const firstName = listings[0].sellerName ?? "Unknown";
      seller = {
        clerkUserId,
        userId: null,
        displayName: firstName,
        bio: null,
        avatarUrl: listings[0].sellerAvatarUrl ?? null,
        githubUrl: null,
        websiteUrl: null,
        createdAt: listings[0].createdAt,
        updatedAt: listings[0].updatedAt,
      };
    }

    const listings = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.sellerClerkId, clerkUserId))
      .orderBy(sql`${listingsTable.createdAt} DESC`);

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

    const [starRow] = await db
      .select({ total: sql<number>`sum(${listingsTable.starCount})::int` })
      .from(listingsTable)
      .where(eq(listingsTable.sellerClerkId, clerkUserId));

    return void res.json({
      clerkUserId: seller.clerkUserId,
      displayName: seller.displayName,
      bio: seller.bio,
      avatarUrl: seller.avatarUrl,
      githubUrl: seller.githubUrl,
      websiteUrl: seller.websiteUrl,
      createdAt: seller.createdAt.toISOString(),
      listings: listings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: l.spaceSlug && spaceMap.has(l.spaceSlug) ? spaceMap.get(l.spaceSlug)! : catMap.get(l.categorySlug) ?? l.categorySlug,
        space: l.spaceSlug ? { slug: l.spaceSlug, name: spaceMap.get(l.spaceSlug) ?? l.spaceSlug } : null,
      })),
      totalStars: starRow?.total ?? 0,
      totalListings: listings.length,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching profile");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/profiles/:clerkUserId", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const params = UpdateProfileParams.safeParse({ clerkUserId: req.params.clerkUserId });
  if (!params.success) {
    return res.status(400).json({ error: "Invalid parameters" });
  }
  const { clerkUserId } = params.data;

  if (userId !== clerkUserId) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const body = UpdateProfileBody.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ error: "Validation failed", details: body.error.issues });
    }

    const { displayName, bio, githubUrl, websiteUrl } = body.data;

    const { validateUrls } = await import("../utils/validation");
    const urlError = validateUrls({ githubUrl, websiteUrl });
    if (urlError) {
      return res.status(400).json({ error: urlError });
    }

    const [seller] = await db
      .insert(sellersTable)
      .values({
        clerkUserId,
        userId: req.dbUserId ?? null,
        displayName: displayName ?? "Unknown",
        bio: bio ?? null,
        githubUrl: githubUrl ?? null,
        websiteUrl: websiteUrl ?? null,
      })
      .onConflictDoUpdate({
        target: sellersTable.clerkUserId,
        set: {
          ...(displayName !== undefined ? { displayName } : {}),
          ...(bio !== undefined ? { bio } : {}),
          ...(githubUrl !== undefined ? { githubUrl } : {}),
          ...(websiteUrl !== undefined ? { websiteUrl } : {}),
          ...(req.dbUserId ? { userId: req.dbUserId } : {}),
        },
      })
      .returning();

    const listings = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.sellerClerkId, clerkUserId));

    const patchCatSlugs = [...new Set(listings.map((l) => l.categorySlug))];
    const patchCategories = patchCatSlugs.length > 0
      ? await db.select().from(categoriesTable).where(inArray(categoriesTable.slug, patchCatSlugs))
      : [];
    const patchCatMap = new Map(patchCategories.map((c) => [c.slug, c.name]));

    const patchSpaceSlugs = [...new Set(listings.map((l) => l.spaceSlug).filter(Boolean))] as string[];
    const patchSpaces = patchSpaceSlugs.length > 0
      ? await db.select().from(spacesTable).where(inArray(spacesTable.slug, patchSpaceSlugs))
      : [];
    const patchSpaceMap = new Map(patchSpaces.map((s) => [s.slug, s.name]));

    const [starRow] = await db
      .select({ total: sql<number>`sum(${listingsTable.starCount})::int` })
      .from(listingsTable)
      .where(eq(listingsTable.sellerClerkId, clerkUserId));

    return void res.json({
      clerkUserId: seller.clerkUserId,
      displayName: seller.displayName,
      bio: seller.bio,
      avatarUrl: seller.avatarUrl,
      githubUrl: seller.githubUrl,
      websiteUrl: seller.websiteUrl,
      createdAt: seller.createdAt.toISOString(),
      listings: listings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: l.spaceSlug && patchSpaceMap.has(l.spaceSlug) ? patchSpaceMap.get(l.spaceSlug)! : patchCatMap.get(l.categorySlug) ?? l.categorySlug,
        space: l.spaceSlug ? { slug: l.spaceSlug, name: patchSpaceMap.get(l.spaceSlug) ?? l.spaceSlug } : null,
      })),
      totalStars: starRow?.total ?? 0,
      totalListings: listings.length,
    });
  } catch (err) {
    req.log.error({ err }, "Error updating profile");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
