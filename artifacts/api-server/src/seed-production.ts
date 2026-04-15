import { db, pool } from "@workspace/db";
import { spacesTable, listingsTable, wikiArticlesTable, glossaryTermsTable, categoriesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { executeBulkImport } from "./lib/bulk-import";
import type { BulkImportPayload } from "./lib/bulk-import";
import seedData from "../../../scripts/data/full-export.json";

async function seedProduction() {
  console.log("[seed-production] Checking if database needs seeding...");

  const [spacesCount] = await db.select({ count: sql<number>`count(*)::int` }).from(spacesTable);
  const [listingsCount] = await db.select({ count: sql<number>`count(*)::int` }).from(listingsTable);
  const [wikiCount] = await db.select({ count: sql<number>`count(*)::int` }).from(wikiArticlesTable);
  const [glossaryCount] = await db.select({ count: sql<number>`count(*)::int` }).from(glossaryTermsTable);
  const [catCount] = await db.select({ count: sql<number>`count(*)::int` }).from(categoriesTable);

  const payload = seedData as unknown as BulkImportPayload;
  const expectedSpaces = payload.spaces.length;
  const expectedListings = payload.listings.length;
  const expectedWiki = payload.wikiArticles.length;
  const expectedGlossary = payload.glossaryTerms.length;
  const expectedCats = payload.categories.length;

  const allPresent =
    spacesCount.count >= expectedSpaces &&
    listingsCount.count >= expectedListings &&
    wikiCount.count >= expectedWiki &&
    glossaryCount.count >= expectedGlossary &&
    catCount.count >= expectedCats;

  if (allPresent) {
    console.log(`[seed-production] Database fully seeded (spaces=${spacesCount.count}, listings=${listingsCount.count}, wiki=${wikiCount.count}, glossary=${glossaryCount.count}, categories=${catCount.count}). Skipping.`);
    await pool.end();
    return;
  }

  if (spacesCount.count > 0 || listingsCount.count > 0) {
    console.log(`[seed-production] Partial data detected (spaces=${spacesCount.count}/${expectedSpaces}, listings=${listingsCount.count}/${expectedListings}). Re-running seed to fill gaps...`);
  }

  console.log("[seed-production] Seeding production data...");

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
