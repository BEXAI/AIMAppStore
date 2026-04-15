import { z } from "zod";
import { db } from "@workspace/db";
import {
  categoriesTable,
  spacesTable,
  listingsTable,
  wikiArticlesTable,
  glossaryTermsTable,
  tagsTable,
  entityLinksTable,
} from "@workspace/db";
import { eq, sql, inArray } from "drizzle-orm";
import slugify from "slugify";

const urlField = z
  .string()
  .url()
  .refine((u) => /^https?:\/\//.test(u), { message: "Must use http or https" })
  .nullable()
  .optional();

const ImportCategorySchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  icon: z.string().min(1).max(50).default("Bot"),
});

const ImportSpaceSchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(2000),
  sidebarContent: z.string().max(5000).nullable().optional(),
  icon: z.string().min(1).max(50).default("Hash"),
  color: z.string().max(20).nullable().optional(),
  isDefault: z.boolean().default(false),
  bannerImageUrl: urlField,
});

const ImportListingSchema = z.object({
  slug: z.string().min(1).max(200).optional(),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(500),
  longDescription: z.string().max(10000).nullable().optional(),
  categorySlug: z.string().min(1),
  spaceSlug: z.string().min(1).optional(),
  tags: z.array(z.string()).default([]),
  price: z.union([z.string(), z.number()]).nullable().optional(),
  isFree: z.boolean().default(true),
  demoUrl: urlField,
  repoUrl: urlField,
  imageUrl: urlField,
  screenshots: z.array(z.string()).default([]),
  sellerClerkId: z.string().default("import_system"),
  sellerName: z.string().default("AIMAPPSTORE"),
  sellerAvatarUrl: z.string().nullable().optional(),
  starCount: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  metadata: z.record(z.unknown()).nullable().optional(),
});

const ImportWikiArticleSchema = z.object({
  slug: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  summary: z.string().min(1).max(1000),
  content: z.string().min(1),
  category: z.string().min(1).max(100).default("guide"),
  spaceSlug: z.string().min(1).optional(),
  tags: z.array(z.string()).default([]),
  icon: z.string().max(50).default("FileText"),
  relatedSlugs: z.array(z.string()).default([]),
  relatedCategorySlug: z.string().nullable().optional(),
});

const ImportGlossaryTermSchema = z.object({
  slug: z.string().min(1).max(200),
  term: z.string().min(1).max(200),
  definition: z.string().min(1),
  spaceSlug: z.string().min(1).optional(),
  relatedWikiSlugs: z.array(z.string()).default([]),
});

const ImportEntityLinkSchema = z.object({
  sourceType: z.string().min(1),
  sourceSlug: z.string().min(1),
  targetType: z.string().min(1),
  targetSlug: z.string().min(1),
  relationship: z.string().min(1),
});

const ImportTagSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).optional(),
});

export const BulkImportPayloadSchema = z.object({
  categories: z.array(ImportCategorySchema).default([]),
  spaces: z.array(ImportSpaceSchema).default([]),
  listings: z.array(ImportListingSchema).default([]),
  wikiArticles: z.array(ImportWikiArticleSchema).default([]),
  glossaryTerms: z.array(ImportGlossaryTermSchema).default([]),
  entityLinks: z.array(ImportEntityLinkSchema).default([]),
  tags: z.array(ImportTagSchema).default([]),
});

export type BulkImportPayload = z.infer<typeof BulkImportPayloadSchema>;

export interface ImportSummary {
  categories: { created: number; updated: number; total: number };
  spaces: { created: number; updated: number; total: number };
  listings: { created: number; updated: number; total: number };
  wikiArticles: { created: number; updated: number; total: number };
  glossaryTerms: { created: number; updated: number; total: number };
  entityLinks: { created: number; total: number };
  tags: { created: number; updated: number; total: number };
}

function makeListingSlug(title: string): string {
  return slugify(title, { lower: true, strict: true });
}

export async function executeBulkImport(payload: BulkImportPayload): Promise<ImportSummary> {
  const summary: ImportSummary = {
    categories: { created: 0, updated: 0, total: payload.categories.length },
    spaces: { created: 0, updated: 0, total: payload.spaces.length },
    listings: { created: 0, updated: 0, total: payload.listings.length },
    wikiArticles: { created: 0, updated: 0, total: payload.wikiArticles.length },
    glossaryTerms: { created: 0, updated: 0, total: payload.glossaryTerms.length },
    entityLinks: { created: 0, total: payload.entityLinks.length },
    tags: { created: 0, updated: 0, total: payload.tags.length },
  };

  await db.transaction(async (tx) => {
    if (payload.categories.length > 0) {
      for (const cat of payload.categories) {
        const [existing] = await tx.select({ id: categoriesTable.id }).from(categoriesTable).where(eq(categoriesTable.slug, cat.slug)).limit(1);
        if (existing) {
          await tx.update(categoriesTable).set({ name: cat.name, description: cat.description, icon: cat.icon }).where(eq(categoriesTable.slug, cat.slug));
          summary.categories.updated++;
        } else {
          await tx.insert(categoriesTable).values({ slug: cat.slug, name: cat.name, description: cat.description, icon: cat.icon });
          summary.categories.created++;
        }
      }
    }

    if (payload.spaces.length > 0) {
      for (const sp of payload.spaces) {
        const [existing] = await tx.select({ id: spacesTable.id }).from(spacesTable).where(eq(spacesTable.slug, sp.slug)).limit(1);
        if (existing) {
          await tx.update(spacesTable).set({
            name: sp.name,
            description: sp.description,
            sidebarContent: sp.sidebarContent ?? null,
            icon: sp.icon,
            color: sp.color ?? null,
            isDefault: sp.isDefault,
            bannerImageUrl: sp.bannerImageUrl ?? null,
          }).where(eq(spacesTable.slug, sp.slug));
          summary.spaces.updated++;
        } else {
          await tx.insert(spacesTable).values({
            slug: sp.slug,
            name: sp.name,
            description: sp.description,
            sidebarContent: sp.sidebarContent ?? null,
            icon: sp.icon,
            color: sp.color ?? null,
            isDefault: sp.isDefault,
            bannerImageUrl: sp.bannerImageUrl ?? null,
          });
          summary.spaces.created++;
        }
      }
    }

    if (payload.tags.length > 0) {
      for (const tag of payload.tags) {
        const tagSlug = tag.slug ?? slugify(tag.name, { lower: true, strict: true });
        const [existing] = await tx.select({ id: tagsTable.id }).from(tagsTable).where(eq(tagsTable.slug, tagSlug)).limit(1);
        if (existing) {
          summary.tags.updated++;
        } else {
          await tx.insert(tagsTable).values({ name: tag.name, slug: tagSlug }).onConflictDoNothing();
          summary.tags.created++;
        }
      }
    }

    if (payload.listings.length > 0) {
      for (const listing of payload.listings) {
        const listingSlug = listing.slug ?? makeListingSlug(listing.title);
        const resolvedSpaceSlug = listing.spaceSlug ?? listing.categorySlug;
        const priceStr = listing.price != null ? String(listing.price) : null;

        const [existing] = await tx.select({ id: listingsTable.id }).from(listingsTable).where(eq(listingsTable.slug, listingSlug)).limit(1);
        if (existing) {
          await tx.update(listingsTable).set({
            title: listing.title,
            description: listing.description,
            longDescription: listing.longDescription ?? null,
            categorySlug: listing.categorySlug,
            spaceSlug: resolvedSpaceSlug,
            tags: listing.tags,
            price: priceStr,
            isFree: listing.isFree,
            demoUrl: listing.demoUrl ?? null,
            repoUrl: listing.repoUrl ?? null,
            imageUrl: listing.imageUrl ?? null,
            screenshots: listing.screenshots,
            sellerName: listing.sellerName,
            sellerAvatarUrl: listing.sellerAvatarUrl ?? null,
            starCount: listing.starCount,
            isFeatured: listing.isFeatured,
            metadata: listing.metadata ?? null,
          }).where(eq(listingsTable.slug, listingSlug));
          summary.listings.updated++;
        } else {
          await tx.insert(listingsTable).values({
            title: listing.title,
            slug: listingSlug,
            description: listing.description,
            longDescription: listing.longDescription ?? null,
            categorySlug: listing.categorySlug,
            spaceSlug: resolvedSpaceSlug,
            tags: listing.tags,
            price: priceStr,
            isFree: listing.isFree,
            demoUrl: listing.demoUrl ?? null,
            repoUrl: listing.repoUrl ?? null,
            imageUrl: listing.imageUrl ?? null,
            screenshots: listing.screenshots,
            sellerClerkId: listing.sellerClerkId,
            sellerName: listing.sellerName,
            sellerAvatarUrl: listing.sellerAvatarUrl ?? null,
            starCount: listing.starCount,
            isFeatured: listing.isFeatured,
            status: "active",
            metadata: listing.metadata ?? null,
          });
          summary.listings.created++;
        }
      }
    }

    if (payload.wikiArticles.length > 0) {
      for (const article of payload.wikiArticles) {
        const [existing] = await tx.select({ id: wikiArticlesTable.id }).from(wikiArticlesTable).where(eq(wikiArticlesTable.slug, article.slug)).limit(1);
        if (existing) {
          await tx.update(wikiArticlesTable).set({
            title: article.title,
            summary: article.summary,
            content: article.content,
            category: article.category,
            spaceSlug: article.spaceSlug ?? null,
            tags: article.tags,
            icon: article.icon,
            relatedSlugs: article.relatedSlugs,
            relatedCategorySlug: article.relatedCategorySlug ?? null,
          }).where(eq(wikiArticlesTable.slug, article.slug));
          summary.wikiArticles.updated++;
        } else {
          await tx.insert(wikiArticlesTable).values({
            slug: article.slug,
            title: article.title,
            summary: article.summary,
            content: article.content,
            category: article.category,
            spaceSlug: article.spaceSlug ?? null,
            tags: article.tags,
            icon: article.icon,
            relatedSlugs: article.relatedSlugs,
            relatedCategorySlug: article.relatedCategorySlug ?? null,
          });
          summary.wikiArticles.created++;
        }
      }
    }

    if (payload.glossaryTerms.length > 0) {
      for (const term of payload.glossaryTerms) {
        const [existing] = await tx.select({ id: glossaryTermsTable.id }).from(glossaryTermsTable).where(eq(glossaryTermsTable.slug, term.slug)).limit(1);
        if (existing) {
          await tx.update(glossaryTermsTable).set({
            term: term.term,
            definition: term.definition,
            spaceSlug: term.spaceSlug ?? null,
            relatedWikiSlugs: term.relatedWikiSlugs,
          }).where(eq(glossaryTermsTable.slug, term.slug));
          summary.glossaryTerms.updated++;
        } else {
          await tx.insert(glossaryTermsTable).values({
            slug: term.slug,
            term: term.term,
            definition: term.definition,
            spaceSlug: term.spaceSlug ?? null,
            relatedWikiSlugs: term.relatedWikiSlugs,
          });
          summary.glossaryTerms.created++;
        }
      }
    }

    if (payload.entityLinks.length > 0) {
      for (const link of payload.entityLinks) {
        let sourceId = 0;
        let targetId = 0;

        if (link.sourceType === "listing") {
          const [r] = await tx.select({ id: listingsTable.id }).from(listingsTable).where(eq(listingsTable.slug, link.sourceSlug)).limit(1);
          sourceId = r?.id ?? 0;
        } else if (link.sourceType === "wiki") {
          const [r] = await tx.select({ id: wikiArticlesTable.id }).from(wikiArticlesTable).where(eq(wikiArticlesTable.slug, link.sourceSlug)).limit(1);
          sourceId = r?.id ?? 0;
        } else if (link.sourceType === "glossary") {
          const [r] = await tx.select({ id: glossaryTermsTable.id }).from(glossaryTermsTable).where(eq(glossaryTermsTable.slug, link.sourceSlug)).limit(1);
          sourceId = r?.id ?? 0;
        }

        if (link.targetType === "listing") {
          const [r] = await tx.select({ id: listingsTable.id }).from(listingsTable).where(eq(listingsTable.slug, link.targetSlug)).limit(1);
          targetId = r?.id ?? 0;
        } else if (link.targetType === "wiki") {
          const [r] = await tx.select({ id: wikiArticlesTable.id }).from(wikiArticlesTable).where(eq(wikiArticlesTable.slug, link.targetSlug)).limit(1);
          targetId = r?.id ?? 0;
        } else if (link.targetType === "glossary") {
          const [r] = await tx.select({ id: glossaryTermsTable.id }).from(glossaryTermsTable).where(eq(glossaryTermsTable.slug, link.targetSlug)).limit(1);
          targetId = r?.id ?? 0;
        }

        if (sourceId > 0 && targetId > 0) {
          await tx.insert(entityLinksTable).values({
            sourceType: link.sourceType,
            sourceId,
            sourceSlug: link.sourceSlug,
            targetType: link.targetType,
            targetId,
            targetSlug: link.targetSlug,
            relationship: link.relationship,
          }).onConflictDoNothing();
          summary.entityLinks.created++;
        }
      }
    }

    await recalculateCounts(tx);
  });

  return summary;
}

async function recalculateCounts(tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) {
  await tx.execute(sql`
    UPDATE categories SET count = (
      SELECT COUNT(*)::int FROM listings WHERE listings.category_slug = categories.slug AND listings.status = 'active'
    )
  `);

  await tx.execute(sql`
    UPDATE spaces SET
      listing_count = (SELECT COUNT(*)::int FROM listings WHERE listings.space_slug = spaces.slug AND listings.status = 'active'),
      wiki_count = (SELECT COUNT(*)::int FROM wiki_articles WHERE wiki_articles.space_slug = spaces.slug)
  `);

  await tx.execute(sql`
    UPDATE tags SET usage_count = (
      SELECT COUNT(*)::int FROM listings WHERE ${sql.raw("tags.name")} = ANY(listings.tags) AND listings.status = 'active'
    )
  `);
}

export async function dryRunImport(payload: BulkImportPayload): Promise<{
  valid: boolean;
  counts: Record<string, number>;
  existingSlugs: Record<string, string[]>;
}> {
  const counts: Record<string, number> = {
    categories: payload.categories.length,
    spaces: payload.spaces.length,
    listings: payload.listings.length,
    wikiArticles: payload.wikiArticles.length,
    glossaryTerms: payload.glossaryTerms.length,
    entityLinks: payload.entityLinks.length,
    tags: payload.tags.length,
  };

  const existingSlugs: Record<string, string[]> = {
    categories: [],
    spaces: [],
    listings: [],
    wikiArticles: [],
    glossaryTerms: [],
  };

  if (payload.categories.length > 0) {
    const slugs = payload.categories.map((c) => c.slug);
    const existing = await db.select({ slug: categoriesTable.slug }).from(categoriesTable).where(inArray(categoriesTable.slug, slugs));
    existingSlugs.categories = existing.map((e) => e.slug);
  }

  if (payload.spaces.length > 0) {
    const slugs = payload.spaces.map((s) => s.slug);
    const existing = await db.select({ slug: spacesTable.slug }).from(spacesTable).where(inArray(spacesTable.slug, slugs));
    existingSlugs.spaces = existing.map((e) => e.slug);
  }

  if (payload.listings.length > 0) {
    const slugs = payload.listings.map((l) => l.slug ?? makeListingSlug(l.title));
    const existing = await db.select({ slug: listingsTable.slug }).from(listingsTable).where(inArray(listingsTable.slug, slugs));
    existingSlugs.listings = existing.map((e) => e.slug);
  }

  if (payload.wikiArticles.length > 0) {
    const slugs = payload.wikiArticles.map((a) => a.slug);
    const existing = await db.select({ slug: wikiArticlesTable.slug }).from(wikiArticlesTable).where(inArray(wikiArticlesTable.slug, slugs));
    existingSlugs.wikiArticles = existing.map((e) => e.slug);
  }

  if (payload.glossaryTerms.length > 0) {
    const slugs = payload.glossaryTerms.map((t) => t.slug);
    const existing = await db.select({ slug: glossaryTermsTable.slug }).from(glossaryTermsTable).where(inArray(glossaryTermsTable.slug, slugs));
    existingSlugs.glossaryTerms = existing.map((e) => e.slug);
  }

  return { valid: true, counts, existingSlugs };
}
