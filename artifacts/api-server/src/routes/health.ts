import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/healthz", async (_req, res) => {
  try {
    await db.execute(sql`SELECT 1`);
    return void res.json({ status: "ok" });
  } catch {
    return void res.status(503).json({ status: "error", message: "Database unavailable" });
  }
});

export default router;
