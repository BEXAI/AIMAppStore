import { pgTable, text, timestamp, primaryKey, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const spaceSubscriptionsTable = pgTable("space_subscriptions", {
  userClerkId: text("user_clerk_id").notNull(),
  spaceSlug: text("space_slug").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ columns: [table.userClerkId, table.spaceSlug] }),
  index("space_subs_space_slug_idx").on(table.spaceSlug),
  index("space_subs_user_idx").on(table.userClerkId),
]);

export const insertSpaceSubscriptionSchema = createInsertSchema(spaceSubscriptionsTable).omit({ createdAt: true });
export type InsertSpaceSubscription = z.infer<typeof insertSpaceSubscriptionSchema>;
export type SpaceSubscription = typeof spaceSubscriptionsTable.$inferSelect;
