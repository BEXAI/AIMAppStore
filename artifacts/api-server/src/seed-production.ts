import { db, pool } from "@workspace/db";
import { spacesTable } from "@workspace/db";
import { executeBulkImport } from "./lib/bulk-import";
import type { BulkImportPayload } from "./lib/bulk-import";
import seedData from "../../../scripts/data/full-export.json";

async function seedProduction() {
  console.log("[seed-production] Checking if database needs seeding...");

  const existing = await db.select().from(spacesTable).limit(1);

  if (existing.length > 0) {
    console.log("[seed-production] Database already has data (spaces exist). Skipping seed.");
    await pool.end();
    return;
  }

  console.log("[seed-production] Database is empty. Seeding production data...");

  const payload = seedData as unknown as BulkImportPayload;

  console.log(`[seed-production] Importing:`);
  console.log(`  - ${payload.categories.length} categories`);
  console.log(`  - ${payload.spaces.length} spaces`);
  console.log(`  - ${payload.listings.length} listings`);
  console.log(`  - ${payload.wikiArticles.length} wiki articles`);
  console.log(`  - ${payload.glossaryTerms.length} glossary terms`);
  console.log(`  - ${payload.entityLinks.length} entity links`);
  console.log(`  - ${payload.tags.length} tags`);

  const summary = await executeBulkImport(payload);

  console.log("[seed-production] Seed complete!");
  console.log(`  Categories: ${summary.categories.created} created, ${summary.categories.updated} updated`);
  console.log(`  Spaces: ${summary.spaces.created} created, ${summary.spaces.updated} updated`);
  console.log(`  Listings: ${summary.listings.created} created, ${summary.listings.updated} updated`);
  console.log(`  Wiki Articles: ${summary.wikiArticles.created} created, ${summary.wikiArticles.updated} updated`);
  console.log(`  Glossary Terms: ${summary.glossaryTerms.created} created, ${summary.glossaryTerms.updated} updated`);
  console.log(`  Entity Links: ${summary.entityLinks.created} created, ${summary.entityLinks.skipped} skipped`);
  console.log(`  Tags: ${summary.tags.created} created, ${summary.tags.updated} updated`);

  await pool.end();
}

seedProduction().catch((err) => {
  console.error("[seed-production] Fatal error:", err);
  process.exit(1);
});
