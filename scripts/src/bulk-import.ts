import fs from "fs";
import path from "path";

async function main() {
  const filePath = process.argv[2];

  if (!filePath) {
    console.error("Usage: pnpm --filter @workspace/scripts run bulk-import <path-to-json>");
    console.error("Options:");
    console.error("  --dry-run   Validate and preview without importing");
    process.exit(1);
  }

  const dryRun = process.argv.includes("--dry-run");
  const apiUrl = process.env.API_URL || "http://localhost:3001";
  const adminKey = process.env.ADMIN_API_KEY;

  if (!adminKey) {
    console.error("Error: ADMIN_API_KEY environment variable is required");
    process.exit(1);
  }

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

  const url = `${apiUrl}/api/admin/import${dryRun ? "?dryRun=true" : ""}`;
  console.log(`${dryRun ? "[DRY RUN] " : ""}Importing from ${resolved}`);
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
