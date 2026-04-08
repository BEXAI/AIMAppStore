import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  listingsTable,
  categoriesTable,
  insertListingSchema,
} from "@workspace/db";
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

    const conditions = [eq(listingsTable.status, "active")];

    if (search) {
      conditions.push(
        or(
          ilike(listingsTable.title, `%${search}%`),
          ilike(listingsTable.description, `%${search}%`)
        )!
      );
    }

    if (category) {
      conditions.push(eq(listingsTable.categorySlug, category));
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

    const uniqueSlugs = [...new Set(listings.map((l) => l.categorySlug))];
    const categories = uniqueSlugs.length > 0
      ? await db.select().from(categoriesTable).where(inArray(categoriesTable.slug, uniqueSlugs))
      : [];
    const catMap = new Map(categories.map((c) => [c.slug, c.name]));

    const result = listings.map((l) => ({
      ...l,
      price: l.price ? parseFloat(l.price) : null,
      category: catMap.get(l.categorySlug) ?? l.categorySlug,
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
    const listings = await db
      .select({ tags: listingsTable.tags })
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"));

    const tagCounts = new Map<string, number>();
    for (const listing of listings) {
      for (const tag of listing.tags) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
    }

    const result = Array.from(tagCounts.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);

    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching tags");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/featured", async (req, res) => {
  try {
    const listings = await db
      .select()
      .from(listingsTable)
      .where(and(eq(listingsTable.isFeatured, true), eq(listingsTable.status, "active")))
      .orderBy(desc(listingsTable.starCount))
      .limit(8);

    const categories = await db.select().from(categoriesTable);
    const catMap = new Map(categories.map((c) => [c.slug, c.name]));

    return void res.json(
      listings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: catMap.get(l.categorySlug) ?? l.categorySlug,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Error fetching featured listings");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/listings/trending", async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit ?? 10), 50);
    const listings = await db
      .select()
      .from(listingsTable)
      .where(eq(listingsTable.status, "active"))
      .orderBy(desc(listingsTable.starCount))
      .limit(limit);

    const categories = await db.select().from(categoriesTable);
    const catMap = new Map(categories.map((c) => [c.slug, c.name]));

    return void res.json(
      listings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: catMap.get(l.categorySlug) ?? l.categorySlug,
      }))
    );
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

    return void res.json({
      ...listing,
      price: listing.price ? parseFloat(listing.price) : null,
      category: category?.name ?? listing.categorySlug,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching listing");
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

    const { title, description, longDescription, categorySlug, tags, price, isFree, demoUrl, repoUrl, imageUrl } = body.data;

    const slug = makeSlug(title);

    const [listing] = await db
      .insert(listingsTable)
      .values({
        title,
        slug,
        description,
        longDescription: longDescription ?? null,
        categorySlug,
        tags: tags ?? [],
        price: price != null ? String(price) : null,
        isFree: isFree ?? true,
        demoUrl: demoUrl ?? null,
        repoUrl: repoUrl ?? null,
        imageUrl: imageUrl ?? null,
        sellerClerkId: userId,
        sellerName: "Unknown",
        screenshots: [],
        status: "active",
      })
      .returning();

    await db
      .update(listingsTable)
      .set({ slug: makeSlug(title, listing.id) })
      .where(eq(listingsTable.id, listing.id));

    const [category] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.slug, listing.categorySlug))
      .limit(1);

    return void res.status(201).json({
      ...listing,
      price: listing.price ? parseFloat(listing.price) : null,
      category: category?.name ?? listing.categorySlug,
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

    return void res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting listing");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
