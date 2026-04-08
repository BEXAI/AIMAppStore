import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sellersTable, listingsTable, starsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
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
        category: l.categorySlug,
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

    const existing = await db
      .select()
      .from(sellersTable)
      .where(eq(sellersTable.clerkUserId, clerkUserId))
      .limit(1);

    let seller;
    if (existing.length === 0) {
      [seller] = await db
        .insert(sellersTable)
        .values({
          clerkUserId,
          displayName: displayName ?? "Unknown",
          bio: bio ?? null,
          githubUrl: githubUrl ?? null,
          websiteUrl: websiteUrl ?? null,
        })
        .returning();
    } else {
      const update: Record<string, unknown> = {};
      if (displayName !== undefined) update.displayName = displayName;
      if (bio !== undefined) update.bio = bio;
      if (githubUrl !== undefined) update.githubUrl = githubUrl;
      if (websiteUrl !== undefined) update.websiteUrl = websiteUrl;

      [seller] = await db
        .update(sellersTable)
        .set(update)
        .where(eq(sellersTable.clerkUserId, clerkUserId))
        .returning();
    }

    const listings = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.sellerClerkId, clerkUserId));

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
        category: l.categorySlug,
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
