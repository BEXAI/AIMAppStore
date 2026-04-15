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
import { eq, sql, inArray, and } from "drizzle-orm";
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

interface EntityCounts {
  created: number;
  updated: number;
  skipped: number;
  total: number;
}

export interface ImportSummary {
  categories: EntityCounts;
  spaces: EntityCounts;
  listings: EntityCounts;
  wikiArticles: EntityCounts;
  glossaryTerms: EntityCounts;
  entityLinks: EntityCounts;
  tags: EntityCounts;
}

function makeListingSlug(title: string): string {
  return slugify(title, { lower: true, strict: true });
}

function zeroCounts(total: number): EntityCounts {
  return { created: 0, updated: 0, skipped: 0, total };
}

export async function executeBulkImport(payload: BulkImportPayload): Promise<ImportSummary> {
  const existingSlugs = await collectExistingSlugs(payload);
  const existingCats = new Set(existingSlugs.categories);
  const existingSpaces = new Set(existingSlugs.spaces);
  const existingListings = new Set(existingSlugs.listings);
  const existingWiki = new Set(existingSlugs.wikiArticles);
  const existingGlossary = new Set(existingSlugs.glossaryTerms);

  let existingTagSlugs = new Set<string>();
  if (payload.tags.length > 0) {
    const tagSlugs = payload.tags.map((t) => t.slug ?? slugify(t.name, { lower: true, strict: true }));
    const existing = await db.select({ slug: tagsTable.slug }).from(tagsTable).where(inArray(tagsTable.slug, tagSlugs));
    existingTagSlugs = new Set(existing.map((e) => e.slug));
  }

  const summary: ImportSummary = {
    categories: zeroCounts(payload.categories.length),
    spaces: zeroCounts(payload.spaces.length),
    listings: zeroCounts(payload.listings.length),
    wikiArticles: zeroCounts(payload.wikiArticles.length),
    glossaryTerms: zeroCounts(payload.glossaryTerms.length),
    entityLinks: zeroCounts(payload.entityLinks.length),
    tags: zeroCounts(payload.tags.length),
  };

  await db.transaction(async (tx) => {
    for (const cat of payload.categories) {
      await tx
        .insert(categoriesTable)
        .values({ slug: cat.slug, name: cat.name, description: cat.description, icon: cat.icon })
        .onConflictDoUpdate({
          target: categoriesTable.slug,
          set: { name: cat.name, description: cat.description, icon: cat.icon },
        });
      if (existingCats.has(cat.slug)) summary.categories.updated++;
      else summary.categories.created++;
    }

    for (const sp of payload.spaces) {
      const vals = {
        name: sp.name,
        description: sp.description,
        sidebarContent: sp.sidebarContent ?? null,
        icon: sp.icon,
        color: sp.color ?? null,
        isDefault: sp.isDefault,
        bannerImageUrl: sp.bannerImageUrl ?? null,
      };
      await tx
        .insert(spacesTable)
        .values({ slug: sp.slug, ...vals })
        .onConflictDoUpdate({ target: spacesTable.slug, set: vals });
      if (existingSpaces.has(sp.slug)) summary.spaces.updated++;
      else summary.spaces.created++;
    }

    for (const tag of payload.tags) {
      const tagSlug = tag.slug ?? slugify(tag.name, { lower: true, strict: true });
      await tx
        .insert(tagsTable)
        .values({ name: tag.name, slug: tagSlug })
        .onConflictDoUpdate({ target: tagsTable.slug, set: { name: tag.name } });
      if (existingTagSlugs.has(tagSlug)) summary.tags.updated++;
      else summary.tags.created++;
    }

    for (const listing of payload.listings) {
      const listingSlug = listing.slug ?? makeListingSlug(listing.title);
      const resolvedSpaceSlug = listing.spaceSlug ?? listing.categorySlug;
      const priceStr = listing.price != null ? String(listing.price) : null;

      const updateSet = {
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
      };

      await tx
        .insert(listingsTable)
        .values({
          ...updateSet,
          slug: listingSlug,
          sellerClerkId: listing.sellerClerkId,
          status: "active",
        })
        .onConflictDoUpdate({ target: listingsTable.slug, set: updateSet });
      if (existingListings.has(listingSlug)) summary.listings.updated++;
      else summary.listings.created++;
    }

    for (const article of payload.wikiArticles) {
      const updateSet = {
        title: article.title,
        summary: article.summary,
        content: article.content,
        category: article.category,
        spaceSlug: article.spaceSlug ?? null,
        tags: article.tags,
        icon: article.icon,
        relatedSlugs: article.relatedSlugs,
        relatedCategorySlug: article.relatedCategorySlug ?? null,
      };

      await tx
        .insert(wikiArticlesTable)
        .values({ slug: article.slug, ...updateSet })
        .onConflictDoUpdate({ target: wikiArticlesTable.slug, set: updateSet });
      if (existingWiki.has(article.slug)) summary.wikiArticles.updated++;
      else summary.wikiArticles.created++;
    }

    for (const term of payload.glossaryTerms) {
      const updateSet = {
        term: term.term,
        definition: term.definition,
        spaceSlug: term.spaceSlug ?? null,
        relatedWikiSlugs: term.relatedWikiSlugs,
      };

      await tx
        .insert(glossaryTermsTable)
        .values({ slug: term.slug, ...updateSet })
        .onConflictDoUpdate({ target: glossaryTermsTable.slug, set: updateSet });
      if (existingGlossary.has(term.slug)) summary.glossaryTerms.updated++;
      else summary.glossaryTerms.created++;
    }

    const existingLinkKeys = new Set<string>();
    if (payload.entityLinks.length > 0) {
      const allLinks = await tx.select({
        key: sql<string>`source_type || '|' || source_slug || '|' || target_type || '|' || target_slug || '|' || relationship`,
      }).from(entityLinksTable);
      for (const l of allLinks) existingLinkKeys.add(l.key);
    }

    for (const link of payload.entityLinks) {
      const sourceId = await resolveEntityId(tx, link.sourceType, link.sourceSlug);
      const targetId = await resolveEntityId(tx, link.targetType, link.targetSlug);

      if (sourceId === 0 || targetId === 0) {
        summary.entityLinks.skipped++;
        continue;
      }

      const linkKey = `${link.sourceType}|${link.sourceSlug}|${link.targetType}|${link.targetSlug}|${link.relationship}`;

      await tx
        .insert(entityLinksTable)
        .values({
          sourceType: link.sourceType,
          sourceId,
          sourceSlug: link.sourceSlug,
          targetType: link.targetType,
          targetId,
          targetSlug: link.targetSlug,
          relationship: link.relationship,
        })
        .onConflictDoUpdate({
          target: [
            entityLinksTable.sourceType,
            entityLinksTable.sourceSlug,
            entityLinksTable.targetType,
            entityLinksTable.targetSlug,
            entityLinksTable.relationship,
          ],
          set: { sourceId, targetId },
        });

      if (existingLinkKeys.has(linkKey)) summary.entityLinks.updated++;
      else summary.entityLinks.created++;
    }

    await recalculateCounts(tx);
  });

  return summary;
}

async function resolveEntityId(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  entityType: string,
  entitySlug: string,
): Promise<number> {
  if (entityType === "listing") {
    const [r] = await tx.select({ id: listingsTable.id }).from(listingsTable).where(eq(listingsTable.slug, entitySlug)).limit(1);
    return r?.id ?? 0;
  }
  if (entityType === "wiki") {
    const [r] = await tx.select({ id: wikiArticlesTable.id }).from(wikiArticlesTable).where(eq(wikiArticlesTable.slug, entitySlug)).limit(1);
    return r?.id ?? 0;
  }
  if (entityType === "glossary") {
    const [r] = await tx.select({ id: glossaryTermsTable.id }).from(glossaryTermsTable).where(eq(glossaryTermsTable.slug, entitySlug)).limit(1);
    return r?.id ?? 0;
  }
  return 0;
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
  summary: ImportSummary;
}> {
  const existingSlugs = await collectExistingSlugs(payload);

  const catSlugs = new Set(existingSlugs.categories);
  const spaceSlugs = new Set(existingSlugs.spaces);
  const listingSlugs = new Set(existingSlugs.listings);
  const wikiSlugs = new Set(existingSlugs.wikiArticles);
  const glossarySlugs = new Set(existingSlugs.glossaryTerms);

  let tagsCounts: EntityCounts;
  if (payload.tags.length > 0) {
    const tagSlugs = payload.tags.map((t) => t.slug ?? slugify(t.name, { lower: true, strict: true }));
    const existing = await db.select({ slug: tagsTable.slug }).from(tagsTable).where(inArray(tagsTable.slug, tagSlugs));
    const existingSet = new Set(existing.map((e) => e.slug));
    tagsCounts = projectCounts(payload.tags, (t) => existingSet.has(t.slug ?? slugify(t.name, { lower: true, strict: true })));
  } else {
    tagsCounts = zeroCounts(0);
  }

  const entityLinksCounts = await projectEntityLinkCounts(payload, listingSlugs, wikiSlugs, glossarySlugs);

  const summary: ImportSummary = {
    categories: projectCounts(payload.categories, (c) => catSlugs.has(c.slug)),
    spaces: projectCounts(payload.spaces, (s) => spaceSlugs.has(s.slug)),
    listings: projectCounts(payload.listings, (l) => listingSlugs.has(l.slug ?? makeListingSlug(l.title))),
    wikiArticles: projectCounts(payload.wikiArticles, (a) => wikiSlugs.has(a.slug)),
    glossaryTerms: projectCounts(payload.glossaryTerms, (t) => glossarySlugs.has(t.slug)),
    entityLinks: entityLinksCounts,
    tags: tagsCounts,
  };

  return { valid: true, summary };
}

async function projectEntityLinkCounts(
  payload: BulkImportPayload,
  existingListingSlugs: Set<string>,
  existingWikiSlugs: Set<string>,
  existingGlossarySlugs: Set<string>,
): Promise<EntityCounts> {
  if (payload.entityLinks.length === 0) return zeroCounts(0);

  const newListingSlugs = new Set(payload.listings.map((l) => l.slug ?? makeListingSlug(l.title)));
  const newWikiSlugs = new Set(payload.wikiArticles.map((a) => a.slug));
  const newGlossarySlugs = new Set(payload.glossaryTerms.map((t) => t.slug));

  function entityExists(type: string, slug: string): boolean {
    if (type === "listing") return existingListingSlugs.has(slug) || newListingSlugs.has(slug);
    if (type === "wiki") return existingWikiSlugs.has(slug) || newWikiSlugs.has(slug);
    if (type === "glossary") return existingGlossarySlugs.has(slug) || newGlossarySlugs.has(slug);
    return false;
  }

  const existingLinkKeys = new Set<string>();
  const allLinks = await db.select({
    key: sql<string>`source_type || '|' || source_slug || '|' || target_type || '|' || target_slug || '|' || relationship`,
  }).from(entityLinksTable);
  for (const l of allLinks) existingLinkKeys.add(l.key);

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const link of payload.entityLinks) {
    if (!entityExists(link.sourceType, link.sourceSlug) || !entityExists(link.targetType, link.targetSlug)) {
      skipped++;
      continue;
    }

    const linkKey = `${link.sourceType}|${link.sourceSlug}|${link.targetType}|${link.targetSlug}|${link.relationship}`;
    if (existingLinkKeys.has(linkKey)) updated++;
    else created++;
  }

  return { created, updated, skipped, total: payload.entityLinks.length };
}

function projectCounts<T>(items: T[], isExisting: (item: T) => boolean): EntityCounts {
  let created = 0;
  let updated = 0;
  for (const item of items) {
    if (isExisting(item)) updated++;
    else created++;
  }
  return { created, updated, skipped: 0, total: items.length };
}

async function collectExistingSlugs(payload: BulkImportPayload) {
  const result: Record<string, string[]> = {
    categories: [],
    spaces: [],
    listings: [],
    wikiArticles: [],
    glossaryTerms: [],
  };

  if (payload.categories.length > 0) {
    const slugs = payload.categories.map((c) => c.slug);
    const existing = await db.select({ slug: categoriesTable.slug }).from(categoriesTable).where(inArray(categoriesTable.slug, slugs));
    result.categories = existing.map((e) => e.slug);
  }

  if (payload.spaces.length > 0) {
    const slugs = payload.spaces.map((s) => s.slug);
    const existing = await db.select({ slug: spacesTable.slug }).from(spacesTable).where(inArray(spacesTable.slug, slugs));
    result.spaces = existing.map((e) => e.slug);
  }

  if (payload.listings.length > 0) {
    const slugs = payload.listings.map((l) => l.slug ?? makeListingSlug(l.title));
    const existing = await db.select({ slug: listingsTable.slug }).from(listingsTable).where(inArray(listingsTable.slug, slugs));
    result.listings = existing.map((e) => e.slug);
  }

  if (payload.wikiArticles.length > 0) {
    const slugs = payload.wikiArticles.map((a) => a.slug);
    const existing = await db.select({ slug: wikiArticlesTable.slug }).from(wikiArticlesTable).where(inArray(wikiArticlesTable.slug, slugs));
    result.wikiArticles = existing.map((e) => e.slug);
  }

  if (payload.glossaryTerms.length > 0) {
    const slugs = payload.glossaryTerms.map((t) => t.slug);
    const existing = await db.select({ slug: glossaryTermsTable.slug }).from(glossaryTermsTable).where(inArray(glossaryTermsTable.slug, slugs));
    result.glossaryTerms = existing.map((e) => e.slug);
  }

  return result;
}
