import { pgTable, text, serial, timestamp, index, customType } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export const glossaryTermsTable = pgTable("glossary_terms", {
  id: serial("id").primaryKey(),
  term: text("term").notNull(),
  slug: text("slug").notNull().unique(),
  definition: text("definition").notNull(),
  spaceSlug: text("space_slug"),
  relatedWikiSlugs: text("related_wiki_slugs").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  searchTsv: tsvector("search_tsv").generatedAlwaysAs(sql`(setweight(to_tsvector('english', immutable_unaccent(coalesce(term, ''))), 'A') || setweight(to_tsvector('english', immutable_unaccent(coalesce(definition, ''))), 'B'))`),
}, (table) => [
  index("glossary_terms_space_slug_idx").on(table.spaceSlug),
  index("glossary_terms_fts_idx").using("gin", table.searchTsv),
]);

export const insertGlossaryTermSchema = createInsertSchema(glossaryTermsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGlossaryTerm = z.infer<typeof insertGlossaryTermSchema>;
export type GlossaryTerm = typeof glossaryTermsTable.$inferSelect;
