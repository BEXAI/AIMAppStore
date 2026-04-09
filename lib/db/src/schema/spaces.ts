import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const spacesTable = pgTable("spaces", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  sidebarContent: text("sidebar_content"),
  icon: text("icon").notNull().default("Hash"),
  bannerImageUrl: text("banner_image_url"),
  color: text("color"),
  subscriberCount: integer("subscriber_count").notNull().default(0),
  listingCount: integer("listing_count").notNull().default(0),
  wikiCount: integer("wiki_count").notNull().default(0),
  isDefault: boolean("is_default").notNull().default(false),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSpaceSchema = createInsertSchema(spacesTable).omit({
  id: true,
  subscriberCount: true,
  listingCount: true,
  wikiCount: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertSpace = z.infer<typeof insertSpaceSchema>;
export type Space = typeof spacesTable.$inferSelect;
