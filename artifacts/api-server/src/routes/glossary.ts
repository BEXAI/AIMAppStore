import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { glossaryTermsTable, entityLinksTable } from "@workspace/db";
import { eq, ilike, or, and, sql } from "drizzle-orm";
import { apiCache } from "../utils/cache";

const router: IRouter = Router();

router.get("/glossary", async (req, res) => {
  try {
    const { search, space } = req.query;

    const conditions: ReturnType<typeof eq>[] = [];

    if (search && typeof search === "string") {
      if (search.length <= 2) {
        conditions.push(
          or(
            ilike(glossaryTermsTable.term, `%${search}%`),
            ilike(glossaryTermsTable.definition, `%${search}%`)
          )!
        );
      } else {
        conditions.push(
          sql`(
            to_tsvector('english', coalesce(${glossaryTermsTable.term}, '') || ' ' || coalesce(${glossaryTermsTable.definition}, ''))
            @@ plainto_tsquery('english', ${search})
          )`
        );
      }
    }

    if (space && typeof space === "string") {
      conditions.push(eq(glossaryTermsTable.spaceSlug, space));
    }

    if (conditions.length === 0) {
      const cached = apiCache.get<unknown>("glossary:all");
      if (cached) {
        res.set("Cache-Control", "public, max-age=600");
        return void res.json(cached);
      }
    }

    let terms;
    if (conditions.length === 0) {
      terms = await db.select().from(glossaryTermsTable).orderBy(glossaryTermsTable.term);
      apiCache.set("glossary:all", terms, 600);
    } else if (conditions.length === 1) {
      terms = await db.select().from(glossaryTermsTable).where(conditions[0]).orderBy(glossaryTermsTable.term);
    } else {
      terms = await db.select().from(glossaryTermsTable).where(and(...conditions)).orderBy(glossaryTermsTable.term);
    }

    if (conditions.length === 0) {
      res.set("Cache-Control", "public, max-age=600");
    }
    return void res.json(terms);
  } catch (err) {
    req.log.error({ err }, "Error fetching glossary terms");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/glossary/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const [term] = await db
      .select()
      .from(glossaryTermsTable)
      .where(eq(glossaryTermsTable.slug, slug))
      .limit(1);

    if (!term) {
      return res.status(404).json({ error: "Term not found" });
    }

    const links = await db
      .select()
      .from(entityLinksTable)
      .where(
        or(
          and(eq(entityLinksTable.sourceType, "glossary"), eq(entityLinksTable.sourceSlug, slug)),
          and(eq(entityLinksTable.targetType, "glossary"), eq(entityLinksTable.targetSlug, slug))
        )
      );

    const relatedEntities = links.map((l) => ({
      type: l.sourceSlug === slug ? l.targetType : l.sourceType,
      slug: l.sourceSlug === slug ? l.targetSlug : l.sourceSlug,
      id: l.sourceSlug === slug ? l.targetId : l.sourceId,
      relationship: l.relationship,
    }));

    return void res.json({ ...term, relatedEntities });
  } catch (err) {
    req.log.error({ err }, "Error fetching glossary term");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
