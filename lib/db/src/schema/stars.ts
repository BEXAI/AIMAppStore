import { pgTable, text, uuid, integer, timestamp, primaryKey, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const starsTable = pgTable("stars", {
  userClerkId: text("user_clerk_id").notNull(),
  userId: uuid("user_id").references(() => usersTable.id),
  listingId: integer("listing_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.userClerkId, table.listingId] }),
  index("stars_listing_id_idx").on(table.listingId),
]);

export const insertStarSchema = createInsertSchema(starsTable).omit({ createdAt: true });
export type InsertStar = z.infer<typeof insertStarSchema>;
export type Star = typeof starsTable.$inferSelect;
