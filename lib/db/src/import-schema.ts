import { z } from "zod/v4";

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
  screenshots: z.array(z.string().url()).default([]),
  sellerClerkId: z.string().default("import_system"),
  sellerName: z.string().default("AIMAPPSTORE"),
  sellerAvatarUrl: urlField,
  starCount: z.number().int().min(0).default(0),
  isFeatured: z.boolean().default(false),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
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
