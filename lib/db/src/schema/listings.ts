import { pgTable, text, serial, integer, boolean, numeric, timestamp, jsonb, index, customType } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  longDescription: text("long_description"),
  categorySlug: text("category_slug").notNull(),
  spaceSlug: text("space_slug"),
  tags: text("tags").array().notNull().default([]),
  price: numeric("price", { precision: 10, scale: 2 }),
  isFree: boolean("is_free").notNull().default(true),
  demoUrl: text("demo_url"),
  repoUrl: text("repo_url"),
  imageUrl: text("image_url"),
  screenshots: text("screenshots").array().notNull().default([]),
  sellerClerkId: text("seller_clerk_id").notNull(),
  sellerName: text("seller_name").notNull(),
  sellerAvatarUrl: text("seller_avatar_url"),
  starCount: integer("star_count").notNull().default(0),
  isFeatured: boolean("is_featured").notNull().default(false),
  status: text("status").notNull().default("active"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  searchTsv: tsvector("search_tsv").generatedAlwaysAs(sql`(setweight(to_tsvector('english', immutable_unaccent(coalesce(title, ''))), 'A') || setweight(to_tsvector('english', immutable_unaccent(coalesce(description, ''))), 'B'))`),
}, (table) => [
  index("listings_category_slug_idx").on(table.categorySlug),
  index("listings_space_slug_idx").on(table.spaceSlug),
  index("listings_status_idx").on(table.status),
  index("listings_seller_clerk_id_idx").on(table.sellerClerkId),
  index("listings_is_featured_idx").on(table.isFeatured),
  index("listings_star_count_idx").on(table.starCount),
  index("listings_tags_gin_idx").using("gin", table.tags),
  index("listings_fts_idx").using("gin", table.searchTsv),
]);

export const insertListingSchema = createInsertSchema(listingsTable).omit({
  id: true,
  starCount: true,
  isFeatured: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listingsTable.$inferSelect;
