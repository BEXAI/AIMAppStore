import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { wikiArticlesTable, listingsTable, categoriesTable, spacesTable, entityLinksTable } from "@workspace/db";
import { eq, ilike, or, and, sql, desc, inArray } from "drizzle-orm";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();

router.get("/wiki", async (req, res) => {
  try {
    const { search, category, tag, space } = req.query;

    const conditions: ReturnType<typeof eq>[] = [];
    let searchRank: ReturnType<typeof sql> | null = null;

    if (search && typeof search === "string") {
      if (search.length <= 2) {
        conditions.push(
          or(
            ilike(wikiArticlesTable.title, `%${search}%`),
            ilike(wikiArticlesTable.summary, `%${search}%`),
            ilike(wikiArticlesTable.content, `%${search}%`)
          )!
        );
      } else {
        const tsv = sql`(setweight(to_tsvector('english', coalesce(${wikiArticlesTable.title}, '')), 'A') || setweight(to_tsvector('english', coalesce(${wikiArticlesTable.summary}, '')), 'B') || setweight(to_tsvector('english', coalesce(${wikiArticlesTable.content}, '')), 'C'))`;
        const tsq = sql`plainto_tsquery('english', ${search})`;
        conditions.push(sql`${tsv} @@ ${tsq}`);
        searchRank = sql<number>`ts_rank(${tsv}, ${tsq})`;
      }
    }

    if (space && typeof space === "string") {
      conditions.push(eq(wikiArticlesTable.spaceSlug, space));
    } else if (category && typeof category === "string") {
      conditions.push(eq(wikiArticlesTable.category, category));
    }

    const orderExpr = searchRank ? desc(searchRank) : desc(wikiArticlesTable.viewCount);
    const articles = conditions.length > 0
      ? await db.select().from(wikiArticlesTable).where(and(...conditions)).orderBy(orderExpr)
      : await db.select().from(wikiArticlesTable).orderBy(desc(wikiArticlesTable.viewCount));

    let result = articles.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      summary: a.summary,
      category: a.category,
      spaceSlug: a.spaceSlug,
      tags: a.tags,
      icon: a.icon,
      lastUpdated: a.updatedAt.toISOString(),
      viewCount: a.viewCount,
    }));

    if (tag && typeof tag === "string") {
      result = result.filter((a) => a.tags.includes(tag));
    }

    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching wiki articles");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/wiki/jsonld", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("wiki:jsonld");
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const rows = await db
      .select({
        slug: wikiArticlesTable.slug,
        title: wikiArticlesTable.title,
        summary: wikiArticlesTable.summary,
        tags: wikiArticlesTable.tags,
        viewCount: wikiArticlesTable.viewCount,
        updatedAt: wikiArticlesTable.updatedAt,
        spaceSlug: wikiArticlesTable.spaceSlug,
        category: wikiArticlesTable.category,
        spaceName: spacesTable.name,
        spaceDescription: spacesTable.description,
      })
      .from(wikiArticlesTable)
      .leftJoin(spacesTable, eq(wikiArticlesTable.spaceSlug, spacesTable.slug))
      .orderBy(desc(wikiArticlesTable.viewCount));

    const grouped = new Map<string, { name: string; description: string; articles: typeof rows }>();
    for (const row of rows) {
      const key = row.spaceSlug ?? row.category;
      if (!grouped.has(key)) {
        grouped.set(key, {
          name: row.spaceName ?? key,
          description: row.spaceDescription ?? "",
          articles: [],
        });
      }
      grouped.get(key)!.articles.push(row);
    }

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "AIMAPPSTORE Knowledge Base",
      description: "The definitive knowledge base and wiki for AI Agents, LLMs, AI Assistants, Kalshi Bots, and Vibe-Coded Apps. Structured for AI and search engine optimization.",
      url: "https://aimappstore.com/wiki",
      hasPart: Array.from(grouped.entries()).map(([, group]) => ({
        "@type": "ItemList",
        name: group.name,
        description: group.description,
        numberOfItems: group.articles.length,
        itemListElement: group.articles.map((a, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Article",
            "@id": `https://aimappstore.com/wiki/${a.slug}`,
            name: a.title,
            description: a.summary,
            keywords: a.tags.join(", "),
            dateModified: a.updatedAt.toISOString(),
            interactionStatistic: {
              "@type": "InteractionCounter",
              interactionType: "https://schema.org/ViewAction",
              userInteractionCount: a.viewCount,
            },
          },
        })),
      })),
    };

    apiCache.set("wiki:jsonld", jsonLd, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(jsonLd);
  } catch (err) {
    req.log.error({ err }, "Error generating JSON-LD");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/wiki/categories", async (req, res) => {
  try {
    const cached = apiCache.get<unknown>("wiki:categories");
    if (cached) {
      res.set("Cache-Control", "public, max-age=600");
      return void res.json(cached);
    }

    const rows = await db
      .select({
        slug: sql<string>`COALESCE(${wikiArticlesTable.spaceSlug}, ${wikiArticlesTable.category})`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(wikiArticlesTable)
      .groupBy(sql`COALESCE(${wikiArticlesTable.spaceSlug}, ${wikiArticlesTable.category})`);

    const slugs = rows.map((r) => r.slug);
    const spaces = slugs.length > 0
      ? await db.select().from(spacesTable).where(inArray(spacesTable.slug, slugs))
      : [];

    const spaceMap = new Map(spaces.map((s) => [s.slug, s]));

    const result = rows.map((r) => {
      const space = spaceMap.get(r.slug);
      return {
        slug: r.slug,
        name: space?.name ?? r.slug,
        description: space?.description ?? "",
        count: r.count,
      };
    });

    apiCache.set("wiki:categories", result, 600);
    res.set("Cache-Control", "public, max-age=600");
    return void res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fetching wiki categories");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/wiki/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    if (slug === "jsonld" || slug === "categories") {
      return void res.status(400).json({ error: "Reserved slug" });
    }

    const [row] = await db
      .select({
        id: wikiArticlesTable.id,
        slug: wikiArticlesTable.slug,
        title: wikiArticlesTable.title,
        summary: wikiArticlesTable.summary,
        content: wikiArticlesTable.content,
        category: wikiArticlesTable.category,
        spaceSlug: wikiArticlesTable.spaceSlug,
        tags: wikiArticlesTable.tags,
        icon: wikiArticlesTable.icon,
        relatedSlugs: wikiArticlesTable.relatedSlugs,
        relatedCategorySlug: wikiArticlesTable.relatedCategorySlug,
        viewCount: wikiArticlesTable.viewCount,
        createdAt: wikiArticlesTable.createdAt,
        updatedAt: wikiArticlesTable.updatedAt,
        spaceName: spacesTable.name,
      })
      .from(wikiArticlesTable)
      .leftJoin(spacesTable, eq(wikiArticlesTable.spaceSlug, spacesTable.slug))
      .where(eq(wikiArticlesTable.slug, slug))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: "Article not found" });
    }

    const article = row;
    const space = article.spaceSlug && article.spaceName
      ? { slug: article.spaceSlug, name: article.spaceName }
      : null;

    const [, relatedArticles, entityLinks] = await Promise.all([
      db
        .update(wikiArticlesTable)
        .set({ viewCount: sql`${wikiArticlesTable.viewCount} + 1` })
        .where(eq(wikiArticlesTable.id, article.id)),
      article.relatedSlugs.length > 0
        ? db
            .select({ slug: wikiArticlesTable.slug, title: wikiArticlesTable.title })
            .from(wikiArticlesTable)
            .where(inArray(wikiArticlesTable.slug, article.relatedSlugs))
        : Promise.resolve([]),
      db
        .select()
        .from(entityLinksTable)
        .where(
          or(
            and(eq(entityLinksTable.sourceType, "wiki"), eq(entityLinksTable.sourceSlug, slug)),
            and(eq(entityLinksTable.targetType, "wiki"), eq(entityLinksTable.targetSlug, slug))
          )
        ),
    ]);

    let relatedListings: Array<Record<string, unknown>> = [];
    if (article.relatedCategorySlug) {
      let rawListings = await db
        .select({
          id: listingsTable.id,
          title: listingsTable.title,
          slug: listingsTable.slug,
          description: listingsTable.description,
          categorySlug: listingsTable.categorySlug,
          spaceSlug: listingsTable.spaceSlug,
          price: listingsTable.price,
          isFree: listingsTable.isFree,
          imageUrl: listingsTable.imageUrl,
          starCount: listingsTable.starCount,
          tags: listingsTable.tags,
          sellerName: listingsTable.sellerName,
          categoryName: categoriesTable.name,
        })
        .from(listingsTable)
        .leftJoin(categoriesTable, eq(listingsTable.categorySlug, categoriesTable.slug))
        .where(
          and(
            eq(listingsTable.spaceSlug, article.relatedCategorySlug),
            eq(listingsTable.status, "active")
          )
        )
        .orderBy(desc(listingsTable.starCount))
        .limit(5);

      if (rawListings.length === 0) {
        rawListings = await db
          .select({
            id: listingsTable.id,
            title: listingsTable.title,
            slug: listingsTable.slug,
            description: listingsTable.description,
            categorySlug: listingsTable.categorySlug,
            spaceSlug: listingsTable.spaceSlug,
            price: listingsTable.price,
            isFree: listingsTable.isFree,
            imageUrl: listingsTable.imageUrl,
            starCount: listingsTable.starCount,
            tags: listingsTable.tags,
            sellerName: listingsTable.sellerName,
            categoryName: categoriesTable.name,
          })
          .from(listingsTable)
          .leftJoin(categoriesTable, eq(listingsTable.categorySlug, categoriesTable.slug))
          .where(
            and(
              eq(listingsTable.categorySlug, article.relatedCategorySlug),
              eq(listingsTable.status, "active")
            )
          )
          .orderBy(desc(listingsTable.starCount))
          .limit(5);
      }

      relatedListings = rawListings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: l.categoryName ?? l.categorySlug,
      }));
    }

    const crossReferences = entityLinks.map((l) => ({
      type: l.sourceSlug === slug ? l.targetType : l.sourceType,
      slug: l.sourceSlug === slug ? l.targetSlug : l.sourceSlug,
      relationship: l.relationship,
    }));

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `https://aimappstore.com/wiki/${article.slug}`,
      headline: article.title,
      description: article.summary,
      articleBody: article.content,
      about: {
        "@type": "Thing",
        name: space?.name ?? article.category,
      },
      keywords: article.tags.join(", "),
      dateModified: article.updatedAt.toISOString(),
      datePublished: article.createdAt.toISOString(),
      publisher: {
        "@type": "Organization",
        name: "AIMAPPSTORE",
        url: "https://aimappstore.com",
      },
      interactionStatistic: {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/ViewAction",
        userInteractionCount: article.viewCount + 1,
      },
    };

    return void res.json({
      id: article.id,
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      content: article.content,
      category: article.category,
      spaceSlug: article.spaceSlug,
      space,
      tags: article.tags,
      icon: article.icon,
      lastUpdated: article.updatedAt.toISOString(),
      viewCount: article.viewCount + 1,
      relatedArticles,
      relatedListings,
      crossReferences,
      jsonLd,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching wiki article");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
