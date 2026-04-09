import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { glossaryTermsTable } from "@workspace/db";
import { eq, ilike, or, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/glossary", async (req, res) => {
  try {
    const { search, space } = req.query;

    const conditions: ReturnType<typeof eq>[] = [];

    if (search && typeof search === "string") {
      conditions.push(
        or(
          ilike(glossaryTermsTable.term, `%${search}%`),
          ilike(glossaryTermsTable.definition, `%${search}%`)
        )!
      );
    }

    if (space && typeof space === "string") {
      conditions.push(eq(glossaryTermsTable.spaceSlug, space));
    }

    const terms = conditions.length > 0
      ? await db.select().from(glossaryTermsTable).where(conditions.length === 1 ? conditions[0] : undefined).orderBy(glossaryTermsTable.term)
      : await db.select().from(glossaryTermsTable).orderBy(glossaryTermsTable.term);

    if (conditions.length > 1) {
      const filtered = await db.select().from(glossaryTermsTable).orderBy(glossaryTermsTable.term);
      const searchTerm = typeof search === "string" ? search.toLowerCase() : "";
      const spaceTerm = typeof space === "string" ? space : "";
      const result = filtered.filter((t) => {
        const matchSearch = !searchTerm || t.term.toLowerCase().includes(searchTerm) || t.definition.toLowerCase().includes(searchTerm);
        const matchSpace = !spaceTerm || t.spaceSlug === spaceTerm;
        return matchSearch && matchSpace;
      });
      return void res.json(result);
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

    return void res.json(term);
  } catch (err) {
    req.log.error({ err }, "Error fetching glossary term");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
