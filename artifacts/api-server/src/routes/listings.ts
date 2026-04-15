import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  listingsTable,
  categoriesTable,
  spacesTable,
  entityLinksTable,
  tagsTable,
  sellersTable,
  insertListingSchema,
} from "@workspace/db";
import { apiCache } from "../utils/cache";
import { buildPrefixTsquery } from "../utils/search";
import {
  GetListingsQueryParams,
  CreateListingBody,
  UpdateListingBody,
  GetListingParams,
  UpdateListingParams,
  DeleteListingParams,
} from "@workspace/api-zod";
import { eq, ilike, or, and, sql, asc, desc, inArray } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import slugify from "slugify";

const router: IRouter = Router();

function makeSlug(title: string, id?: number) {
  const base = slugify(title, { lower: true, strict: true });
  return id ? `${base}-${id}` : base;
}

function resolveSpaceName(spaceSlug: string | null, spaceMap: Map<string, string>, catMap: Map<string, string>, categorySlug: string): string {
  if (spaceSlug && spaceMap.has(spaceSlug)) return spaceMap.get(spaceSlug)!;
  return catMap.get(categorySlug) ?? categorySlug;
}

router.get("/listings", async (req, res) => {
  try {
    const query = GetListingsQueryParams.safeParse(req.query);
    if (!query.success) {
      return res.status(400).json({ error: "Invalid query parameters" });
    }

    const {
      search,
      category,
      tags,
      minPrice,
      maxPrice,
      isFree,
      sort = "newest",
      page = 1,
      limit = 20,
    } = query.data;

    const space = query.data.space;

    const conditions = [eq(listingsTable.status, "active")];

    let searchRank: ReturnType<typeof sql> | null = null;
    if (search) {
      if (search.length <= 2) {
        conditions.push(
          or(
            ilike(listingsTable.title, `%${search}%`),
            ilike(listingsTable.description, `%${search}%`),
            ilike(listingsTable.slug, `%${search}%`)
          )!
        );
      } else {
        const tsq = buildPrefixTsquery(search);
        conditions.push(sql`search_tsv @@ ${tsq}`);
        searchRank = sql<number>`ts_rank(search_tsv, ${tsq})`;
      }
    }

    if (category) {
      conditions.push(eq(listingsTable.categorySlug, category));
    }

    if (space) {
      conditions.push(eq(listingsTable.spaceSlug, space));
    }

    if (tags) {
      const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);
      if (tagList.length > 0) {
        conditions.push(sql`${listingsTable.tags} && ${sql`ARRAY[${sql.join(tagList.map(t => sql`${t}`), sql`, `)}]::text[]`}`);
      }
    }

    if (minPrice !== undefined) {
      conditions.push(sql`${listingsTable.price}::numeric >= ${minPrice}`);
    }

    if (maxPrice !== undefined && maxPrice !== null) {
      conditions.push(sql`${listingsTable.price}::numeric <= ${maxPrice}`);
    }

    if (isFree !== undefined) {
      conditions.push(eq(listingsTable.isFree, isFree));
    }

    const orderBy = (() => {
      if (searchRank) {
        return desc(searchRank);
      }
      switch (sort) {
        case "oldest":
          return asc(listingsTable.createdAt);
        case "popular":
        case "trending":
          return desc(listingsTable.starCount);
        case "price_asc":
          return asc(listingsTable.price);
        case "price_desc":
          return desc(listingsTable.price);
        default:
          return desc(listingsTable.createdAt);
      }
    })();

    const pageNum = Number(page);
    const limitNum = Math.min(Number(limit), 100);
    const offset = (pageNum - 1) * limitNum;

    const [listings, [{ count }]] = await Promise.all([
      db
        .select()
        .from(listingsTable)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limitNum)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(listingsTable)
        .where(and(...conditions)),
    ]);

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

    const result = listings.map((l) => ({
      ...l,
      price: l.price ? parseFloat(l.price) : null,
      category: resolveSpaceName(l.spaceSlug, spaceMap, catMap, l.categorySlug),
      space: l.spaceSlug ? { slug: l.spaceSlug, name: spaceMap.get(l.spaceSlug) ?? l.spaceSlug } : null,
    }));

    return void res.json({
      listings: result,
      total: count,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(count / limitNum),
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching listings");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/tags", async (req, res) => {
  try {
    const tags = await db
      .select()
      .from(tagsTable)
      .orderBy(desc(tagsTable.usageCount));

    return void res.json(tags.map((t) => ({ tag: t.name, count: t.usageCount })));
  } catch (err) {
    req.log.error({ err }, "Error fetching tags");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/featured", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("listings:featured");
    if (cached) {
      res.set("Cache-Control", "public, max-age=300");
      return void res.json(cached);
    }

    const listings = await db
      .select()
      .from(listingsTable)
      .where(and(eq(listingsTable.isFeatured, true), eq(listingsTable.status, "active")))
      .orderBy(desc(listingsTable.starCount))
      .limit(8);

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

    const featuredResult = listings.map((l) => ({
      ...l,
      price: l.price ? parseFloat(l.price) : null,
      category: resolveSpaceName(l.spaceSlug, spaceMap, catMap, l.categorySlug),
      space: l.spaceSlug ? { slug: l.spaceSlug, name: spaceMap.get(l.spaceSlug) ?? l.spaceSlug } : null,
    }));

    apiCache.set("listings:featured", featuredResult, 300);
    res.set("Cache-Control", "public, max-age=300");
    return void res.json(featuredResult);
  } catch (err) {
    req.log.error({ err }, "Error fetching featured listings");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/trending", async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit ?? 10), 50);
    const cacheKey = `listings:trending:${limit}`;
    const cached = apiCache.get<unknown>(cacheKey);
    if (cached) {
      res.set("Cache-Control", "public, max-age=300");
      return void res.json(cached);
    }

    const listings = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"))
      .orderBy(desc(listingsTable.starCount))
      .limit(limit);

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

    const trendingResult = listings.map((l) => ({
      ...l,
      price: l.price ? parseFloat(l.price) : null,
      category: resolveSpaceName(l.spaceSlug, spaceMap, catMap, l.categorySlug),
      space: l.spaceSlug ? { slug: l.spaceSlug, name: spaceMap.get(l.spaceSlug) ?? l.spaceSlug } : null,
    }));

    apiCache.set(cacheKey, trendingResult, 300);
    res.set("Cache-Control", "public, max-age=300");
    return void res.json(trendingResult);
  } catch (err) {
    req.log.error({ err }, "Error fetching trending listings");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/:id", async (req, res) => {
  try {
    const params = GetListingParams.safeParse({ id: req.params.id });
    if (!params.success) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const [listing] = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.id, params.data.id))
      .limit(1);

    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    const [category] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, listing.categorySlug))
      .limit(1);

    let space = null;
    if (listing.spaceSlug) {
      const [s] = await db.select().from(spacesTable).where(eq(spacesTable.slug, listing.spaceSlug)).limit(1);
      if (s) space = { slug: s.slug, name: s.name };
    }

    const listingEntityLinks = await db
      .select()
      .from(entityLinksTable)
      .where(
        or(
          and(eq(entityLinksTable.sourceType, "listing"), eq(entityLinksTable.sourceSlug, listing.slug)),
          and(eq(entityLinksTable.targetType, "listing"), eq(entityLinksTable.targetSlug, listing.slug))
        )
      );

    const crossReferences = listingEntityLinks.map((l) => ({
      type: l.sourceSlug === listing.slug ? l.targetType : l.sourceType,
      slug: l.sourceSlug === listing.slug ? l.targetSlug : l.sourceSlug,
      relationship: l.relationship,
    }));

    const meta = listing.metadata as Record<string, string> | null;
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": `https://aimappstore.com/listing/${listing.id}`,
      name: listing.title,
      description: listing.description,
      url: listing.demoUrl ?? `https://aimappstore.com/listing/${listing.id}`,
      applicationCategory: space?.name ?? category?.name ?? listing.categorySlug,
      offers: {
        "@type": "Offer",
        price: listing.isFree ? "0" : (listing.price ?? "0"),
        priceCurrency: "USD",
      },
      author: {
        "@type": "Person",
        name: listing.sellerName,
      },
      interactionStatistic: {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/LikeAction",
        userInteractionCount: listing.starCount,
      },
      keywords: listing.tags.join(", "),
      ...(meta?.license ? { license: meta.license } : {}),
      ...(meta?.language ? { programmingLanguage: meta.language } : {}),
      ...(listing.repoUrl ? { codeRepository: listing.repoUrl } : {}),
    };

    return void res.json({
      ...listing,
      price: listing.price ? parseFloat(listing.price) : null,
      category: category?.name ?? listing.categorySlug,
      space,
      crossReferences,
      jsonLd,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching listing");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/:id/related", async (req, res) => {
  try {
    const params = GetListingParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const cacheKey = `related:${params.data.id}`;
    const cached = apiCache.get<unknown>(cacheKey);
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const [listing] = await db
      .select({ id: listingsTable.id, slug: listingsTable.slug, spaceSlug: listingsTable.spaceSlug, categorySlug: listingsTable.categorySlug })
      .from(listingsTable)
      .where(eq(listingsTable.id, params.data.id))
      .limit(1);

    if (!listing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    const links = await db
      .select()
      .from(entityLinksTable)
      .where(
        or(
          and(eq(entityLinksTable.sourceType, "listing"), eq(entityLinksTable.sourceSlug, listing.slug)),
          and(eq(entityLinksTable.targetType, "listing"), eq(entityLinksTable.targetSlug, listing.slug))
        )
      );

    const relatedSlugs = links
      .filter(l => {
        if (l.sourceType === "listing" && l.targetType === "listing") return true;
        return false;
      })
      .map(l => ({
        slug: l.sourceSlug === listing.slug ? l.targetSlug : l.sourceSlug,
        relationship: l.relationship,
      }));

    const uniqueSlugs = [...new Map(relatedSlugs.map(r => [r.slug, r])).values()];

    let relatedListings: Array<Record<string, unknown>> = [];

    if (uniqueSlugs.length > 0) {
      const slugList = uniqueSlugs.map(r => r.slug);
      const listings = await db
        .select({
          id: listingsTable.id,
          title: listingsTable.title,
          slug: listingsTable.slug,
          description: listingsTable.description,
          categorySlug: listingsTable.categorySlug,
          spaceSlug: listingsTable.spaceSlug,
          imageUrl: listingsTable.imageUrl,
          starCount: listingsTable.starCount,
          isFree: listingsTable.isFree,
          price: listingsTable.price,
          isFeatured: listingsTable.isFeatured,
        })
        .from(listingsTable)
        .where(and(inArray(listingsTable.slug, slugList), eq(listingsTable.status, "active")));

      relatedListings = listings.map(l => {
        const rel = uniqueSlugs.find(r => r.slug === l.slug);
        return { ...l, relationship: rel?.relationship ?? "related" };
      });
    }

    if (relatedListings.length < 6 && listing.spaceSlug) {
      const existingIds = new Set([listing.id, ...relatedListings.map(r => (r as any).id)]);
      const sameSpace = await db
        .select({
          id: listingsTable.id,
          title: listingsTable.title,
          slug: listingsTable.slug,
          description: listingsTable.description,
          categorySlug: listingsTable.categorySlug,
          spaceSlug: listingsTable.spaceSlug,
          imageUrl: listingsTable.imageUrl,
          starCount: listingsTable.starCount,
          isFree: listingsTable.isFree,
          price: listingsTable.price,
          isFeatured: listingsTable.isFeatured,
        })
        .from(listingsTable)
        .where(and(eq(listingsTable.spaceSlug, listing.spaceSlug), eq(listingsTable.status, "active")))
        .orderBy(desc(listingsTable.starCount))
        .limit(6 + existingIds.size);

      for (const l of sameSpace) {
        if (relatedListings.length >= 6) break;
        if (!existingIds.has(l.id)) {
          relatedListings.push({ ...l, relationship: "same_space" });
          existingIds.add(l.id);
        }
      }
    }

    const result = { related: relatedListings };
    apiCache.set(cacheKey, result, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching related listings");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/listings", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const body = CreateListingBody.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ error: "Validation failed", details: body.error.issues });
    }

    const { title, description, longDescription, categorySlug, tags, price, isFree, demoUrl, repoUrl, imageUrl, spaceSlug, metadata } = body.data;

    const { validateUrls } = await import("../utils/validation");
    const urlError = validateUrls({ demoUrl, repoUrl, imageUrl });
    if (urlError) {
      return res.status(400).json({ error: urlError });
    }

    const resolvedSpaceSlug = spaceSlug ?? categorySlug;

    const [seller] = await db
      .select({ displayName: sellersTable.displayName, userId: sellersTable.userId, avatarUrl: sellersTable.avatarUrl })
      .from(sellersTable)
      .where(eq(sellersTable.clerkUserId, userId))
      .limit(1);
    const sellerName = seller?.displayName ?? "Unknown";
    const sellerAvatarUrl = seller?.avatarUrl ?? null;

    if (seller && !seller.userId && req.dbUserId) {
      await db
        .update(sellersTable)
        .set({ userId: req.dbUserId })
        .where(eq(sellersTable.clerkUserId, userId));
    }

    const baseSlug = slugify(title, { lower: true, strict: true });
    const tagsArr = tags ?? [];
    const priceStr = price != null ? String(price) : null;

    const [listing] = await db
      .insert(listingsTable)
      .values({
        id: sql`nextval('listings_id_seq')`,
        title,
        slug: sql`${baseSlug} || '-' || currval('listings_id_seq')::text`,
        description,
        longDescription: longDescription ?? null,
        categorySlug,
        spaceSlug: resolvedSpaceSlug,
        tags: tagsArr,
        price: priceStr,
        isFree: isFree ?? true,
        demoUrl: demoUrl ?? null,
        repoUrl: repoUrl ?? null,
        imageUrl: imageUrl ?? null,
        sellerClerkId: userId,
        sellerName,
        sellerAvatarUrl,
        screenshots: [],
        status: "active",
        metadata: metadata ?? null,
      })
      .returning();

    const [cat] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, listing.categorySlug))
      .limit(1);

    apiCache.invalidateByPrefix("listings:");
    apiCache.invalidate("stats:platform");
    apiCache.invalidate("categories");

    return void res.status(201).json({
      ...listing,
      price: listing.price ? parseFloat(listing.price) : null,
      category: cat?.name ?? listing.categorySlug,
    });
  } catch (err) {
    req.log.error({ err }, "Error creating listing");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/listings/:id", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const params = UpdateListingParams.safeParse({ id: req.params.id });
    if (!params.success) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const body = UpdateListingBody.safeParse(req.body);
    if (!body.success) {
      return res.status(400).json({ error: "Validation failed" });
    }

    const [existing] = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.id, params.data.id))
      .limit(1);

    if (!existing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    if (existing.sellerClerkId !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { validateUrls } = await import("../utils/validation");
    const urlError = validateUrls({ demoUrl: body.data.demoUrl, repoUrl: body.data.repoUrl, imageUrl: body.data.imageUrl });
    if (urlError) {
      return res.status(400).json({ error: urlError });
    }

    const update: Record<string, unknown> = {};
    const d = body.data;
    if (d.title !== undefined) { update.title = d.title; update.slug = makeSlug(d.title, existing.id); }
    if (d.description !== undefined) update.description = d.description;
    if (d.longDescription !== undefined) update.longDescription = d.longDescription;
    if (d.categorySlug !== undefined) update.categorySlug = d.categorySlug;
    if (d.tags !== undefined) update.tags = d.tags;
    if (d.price !== undefined) update.price = d.price != null ? String(d.price) : null;
    if (d.isFree !== undefined) update.isFree = d.isFree;
    if (d.demoUrl !== undefined) update.demoUrl = d.demoUrl;
    if (d.repoUrl !== undefined) update.repoUrl = d.repoUrl;
    if (d.imageUrl !== undefined) update.imageUrl = d.imageUrl;

    if (d.spaceSlug !== undefined) update.spaceSlug = d.spaceSlug;
    if (d.metadata !== undefined) update.metadata = d.metadata;

    const [updated] = await db
      .update(listingsTable)
      .set(update)
      .where(eq(listingsTable.id, params.data.id))
      .returning();

    const [category] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, updated.categorySlug))
      .limit(1);

    apiCache.invalidateByPrefix("listings:");
    apiCache.invalidate("stats:platform");
    apiCache.invalidate("categories");

    return void res.json({
      ...updated,
      price: updated.price ? parseFloat(updated.price) : null,
      category: category?.name ?? updated.categorySlug,
    });
  } catch (err) {
    req.log.error({ err }, "Error updating listing");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/listings/:id", async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const params = DeleteListingParams.safeParse({ id: req.params.id });
    if (!params.success) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const [existing] = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.id, params.data.id))
      .limit(1);

    if (!existing) {
      return res.status(404).json({ error: "Listing not found" });
    }

    if (existing.sellerClerkId !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await db.delete(listingsTable).where(eq(listingsTable.id, params.data.id));

    apiCache.invalidateByPrefix("listings:");
    apiCache.invalidate("stats:platform");
    apiCache.invalidate("categories");

    return void res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting listing");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
