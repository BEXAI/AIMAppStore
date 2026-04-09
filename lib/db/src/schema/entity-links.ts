import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const entityLinksTable = pgTable("entity_links", {
  id: serial("id").primaryKey(),
  sourceType: text("source_type").notNull(),
  sourceId: integer("source_id").notNull(),
  sourceSlug: text("source_slug").notNull().default(""),
  targetType: text("target_type").notNull(),
  targetId: integer("target_id").notNull(),
  targetSlug: text("target_slug").notNull().default(""),
  relationship: text("relationship").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEntityLinkSchema = createInsertSchema(entityLinksTable).omit({
  id: true,
  createdAt: true,
});
export type InsertEntityLink = z.infer<typeof insertEntityLinkSchema>;
export type EntityLink = typeof entityLinksTable.$inferSelect;
