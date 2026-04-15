import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const args = process.argv.slice(2);
  const filePath = args.find((a) => !a.startsWith("--"));

  if (!filePath) {
    console.error("Usage: pnpm --filter @workspace/scripts run bulk-import <path-to-json> [options]");
    console.error("Options:");
    console.error("  --dry-run   Validate and preview without importing");
    console.error("  --local     Import directly via Drizzle (bypasses API server)");
    process.exit(1);
  }

  const dryRun = args.includes("--dry-run");
  const local = args.includes("--local");

  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    console.error(`File not found: ${resolved}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(resolved, "utf-8");
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    console.error("Invalid JSON in file");
    process.exit(1);
  }

  if (local) {
    await runLocal(payload, dryRun, resolved);
  } else {
    await runViaApi(payload, dryRun, resolved);
  }
}

async function runLocal(payload: unknown, dryRun: boolean, filePath: string) {
  // Dynamic import to avoid rootDir issues — resolved at runtime by tsx
  const importPath = path.resolve(__dirname, "../../artifacts/api-server/src/lib/bulk-import.ts");
  const mod = await import(importPath) as {
    BulkImportPayloadSchema: { safeParse: (d: unknown) => { success: boolean; data?: unknown; error?: { issues: Array<{ path: (string | number)[]; message: string }> } } };
    executeBulkImport: (d: unknown) => Promise<unknown>;
    dryRunImport: (d: unknown) => Promise<unknown>;
  };

  const parsed = mod.BulkImportPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    console.error("Validation failed:");
    for (const issue of parsed.error!.issues) {
      console.error(`  ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }

  console.log(`${dryRun ? "[DRY RUN] " : "[LOCAL] "}Importing from ${filePath}`);

  if (dryRun) {
    const result = await mod.dryRunImport(parsed.data);
    console.log("Result:");
    console.log(JSON.stringify(result, null, 2));
  } else {
    const summary = await mod.executeBulkImport(parsed.data);
    console.log("Result:");
    console.log(JSON.stringify(summary, null, 2));
  }

  process.exit(0);
}

async function runViaApi(payload: unknown, dryRun: boolean, filePath: string) {
  const importPath = path.resolve(__dirname, "../../artifacts/api-server/src/lib/bulk-import.ts");
  const mod = await import(importPath) as {
    BulkImportPayloadSchema: { safeParse: (d: unknown) => { success: boolean; data?: unknown; error?: { issues: Array<{ path: (string | number)[]; message: string }> } } };
  };

  const parsed = mod.BulkImportPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    console.error("Validation failed:");
    for (const issue of parsed.error!.issues) {
      console.error(`  ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }

  const apiUrl = process.env.API_URL || "http://localhost:3001";
  const adminKey = process.env.ADMIN_API_KEY;

  if (!adminKey) {
    console.error("Error: ADMIN_API_KEY environment variable is required (or use --local to bypass the API)");
    process.exit(1);
  }

  const url = `${apiUrl}/api/admin/import${dryRun ? "?dryRun=true" : ""}`;
  console.log(`${dryRun ? "[DRY RUN] " : ""}Importing from ${filePath}`);
  console.log(`POST ${url}`);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Api-Key": adminKey,
    },
    body: JSON.stringify(payload),
  });

  const body = await res.json();

  if (!res.ok) {
    console.error(`Error ${res.status}:`);
    console.error(JSON.stringify(body, null, 2));
    process.exit(1);
  }

  console.log("Result:");
  console.log(JSON.stringify(body, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
