import { pgTable, text, serial, integer, timestamp, index, customType } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export const wikiArticlesTable = pgTable("wiki_articles", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  spaceSlug: text("space_slug"),
  tags: text("tags").array().notNull().default([]),
  icon: text("icon").notNull().default("FileText"),
  relatedSlugs: text("related_slugs").array().notNull().default([]),
  relatedCategorySlug: text("related_category_slug"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  searchTsv: tsvector("search_tsv").generatedAlwaysAs(sql`(setweight(to_tsvector('english', immutable_unaccent(coalesce(title, ''))), 'A') || setweight(to_tsvector('english', immutable_unaccent(coalesce(summary, ''))), 'B') || setweight(to_tsvector('english', immutable_unaccent(coalesce(content, ''))), 'C'))`),
}, (table) => [
  index("wiki_articles_space_slug_idx").on(table.spaceSlug),
  index("wiki_articles_category_idx").on(table.category),
  index("wiki_articles_fts_idx").using("gin", table.searchTsv),
]);

export const insertWikiArticleSchema = createInsertSchema(wikiArticlesTable).omit({
  id: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertWikiArticle = z.infer<typeof insertWikiArticleSchema>;
export type WikiArticle = typeof wikiArticlesTable.$inferSelect;
