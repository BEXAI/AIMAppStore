import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { wikiArticlesTable, listingsTable, categoriesTable } from "@workspace/db";
import { eq, ilike, or, and, sql, desc, inArray } from "drizzle-orm";

const router: IRouter = Router();

router.get("/wiki", async (req, res) => {
  try {
    const { search, category, tag } = req.query;

    const conditions: ReturnType<typeof eq>[] = [];

    if (search && typeof search === "string") {
      conditions.push(
        or(
          ilike(wikiArticlesTable.title, `%${search}%`),
          ilike(wikiArticlesTable.summary, `%${search}%`),
          ilike(wikiArticlesTable.content, `%${search}%`)
        )!
      );
    }

    if (category && typeof category === "string") {
      conditions.push(eq(wikiArticlesTable.category, category));
    }

    const articles = conditions.length > 0
      ? await db.select().from(wikiArticlesTable).where(and(...conditions)).orderBy(desc(wikiArticlesTable.viewCount))
      : await db.select().from(wikiArticlesTable).orderBy(desc(wikiArticlesTable.viewCount));

    let result = articles.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      summary: a.summary,
      category: a.category,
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
    const articles = await db.select().from(wikiArticlesTable).orderBy(desc(wikiArticlesTable.viewCount));

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "AIMAPPSTORE Knowledge Base",
      description: "The definitive knowledge base and wiki for AI Agents, LLMs, AI Assistants, Kalshi Bots, and Vibe-Coded Apps. Structured for AI and search engine optimization.",
      url: "https://aimappstore.com/wiki",
      hasPart: articles.map((a) => ({
        "@type": "Article",
        "@id": `https://aimappstore.com/wiki/${a.slug}`,
        name: a.title,
        description: a.summary,
        about: {
          "@type": "Thing",
          name: a.category,
        },
        keywords: a.tags.join(", "),
        dateModified: a.updatedAt.toISOString(),
        interactionStatistic: {
          "@type": "InteractionCounter",
          interactionType: "https://schema.org/ViewAction",
          userInteractionCount: a.viewCount,
        },
      })),
    };

    return void res.json(jsonLd);
  } catch (err) {
    req.log.error({ err }, "Error generating JSON-LD");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/wiki/categories", async (req, res) => {
  try {
    const articles = await db.select().from(wikiArticlesTable);

    const categoryMap = new Map<string, { name: string; description: string; count: number }>();

    const categoryMeta: Record<string, { name: string; description: string }> = {
      "large-language-models": { name: "Large Language Models", description: "GPT, Claude, Gemini, LLaMA, and other foundation models" },
      "ai-agents": { name: "AI Agents", description: "Autonomous AI systems that plan, reason, and execute tasks" },
      "tools-and-frameworks": { name: "Tools & Frameworks", description: "LangChain, AutoGPT, CrewAI, and other AI development tools" },
      "skills-and-techniques": { name: "Skills & Techniques", description: "Prompt engineering, RAG, fine-tuning, and AI development skills" },
      "platforms": { name: "Platforms", description: "Kalshi, Replit, HuggingFace, and AI-powered platforms" },
      "applications": { name: "Applications", description: "Real-world AI applications across industries" },
    };

    for (const article of articles) {
      const existing = categoryMap.get(article.category);
      if (existing) {
        existing.count++;
      } else {
        const meta = categoryMeta[article.category] ?? { name: article.category, description: "" };
        categoryMap.set(article.category, { ...meta, count: 1 });
      }
    }

    const result = Array.from(categoryMap.entries()).map(([slug, data]) => ({
      slug,
      name: data.name,
      description: data.description,
      count: data.count,
    }));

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

    const [article] = await db
      .select()
      .from(wikiArticlesTable)
      .where(eq(wikiArticlesTable.slug, slug))
      .limit(1);

    if (!article) {
      return res.status(404).json({ error: "Article not found" });
    }

    await db
      .update(wikiArticlesTable)
      .set({ viewCount: sql`${wikiArticlesTable.viewCount} + 1` })
      .where(eq(wikiArticlesTable.id, article.id));

    const relatedArticles = article.relatedSlugs.length > 0
      ? await db
          .select({ slug: wikiArticlesTable.slug, title: wikiArticlesTable.title })
          .from(wikiArticlesTable)
          .where(inArray(wikiArticlesTable.slug, article.relatedSlugs))
      : [];

    let relatedListings: Array<Record<string, unknown>> = [];
    if (article.relatedCategorySlug) {
      const rawListings = await db
        .select()
        .from(listingsTable)
        .where(
          and(
            eq(listingsTable.categorySlug, article.relatedCategorySlug),
            eq(listingsTable.status, "active")
          )
        )
        .orderBy(desc(listingsTable.starCount))
        .limit(5);

      const categories = await db.select().from(categoriesTable);
      const catMap = new Map(categories.map((c) => [c.slug, c.name]));

      relatedListings = rawListings.map((l) => ({
        ...l,
        price: l.price ? parseFloat(l.price) : null,
        category: catMap.get(l.categorySlug) ?? l.categorySlug,
      }));
    }

    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `https://aimappstore.com/wiki/${article.slug}`,
      headline: article.title,
      description: article.summary,
      articleBody: article.content,
      about: {
        "@type": "Thing",
        name: article.category,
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
      tags: article.tags,
      icon: article.icon,
      lastUpdated: article.updatedAt.toISOString(),
      viewCount: article.viewCount + 1,
      relatedArticles,
      relatedListings,
      jsonLd,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching wiki article");
    return void res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
