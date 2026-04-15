import { Router, type IRouter } from "express";
import { BulkImportPayloadSchema, executeBulkImport, dryRunImport } from "../lib/bulk-import";

const router: IRouter = Router();

function validateAdminKey(req: { headers: Record<string, string | string[] | undefined> }): boolean {
  const key = process.env.ADMIN_API_KEY;
  if (!key) return false;
  const provided = req.headers["x-admin-api-key"];
  if (typeof provided !== "string") return false;
  return provided === key;
}

router.post("/admin/import", async (req, res) => {
  if (!validateAdminKey(req)) {
    return void res.status(401).json({ error: "Unauthorized: invalid or missing X-Admin-Api-Key header" });
  }

  const dryRun = req.query.dryRun === "true";

  const parsed = BulkImportPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return void res.status(400).json({
      error: "Validation failed",
      details: parsed.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      })),
    });
  }

  try {
    if (dryRun) {
      const result = await dryRunImport(parsed.data);
      return void res.json({
        dryRun: true,
        ...result,
      });
    }

    const summary = await executeBulkImport(parsed.data);
    return void res.status(201).json({
      success: true,
      summary,
    });
  } catch (err) {
    req.log.error({ err }, "Bulk import failed");
    return void res.status(500).json({ error: "Import failed", message: err instanceof Error ? err.message : "Unknown error" });
  }
});

export default router;
