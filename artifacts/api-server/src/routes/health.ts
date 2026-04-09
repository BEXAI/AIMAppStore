import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/healthz", async (req, res) => {
  try {
    await db.execute(sql`SELECT 1`);
    return void res.json({ status: "ok" });
  } catch (err) {
    req.log.error({ err }, "Health check failed: database unavailable");
    return void res.status(503).json({ status: "error", message: "Database unavailable" });
  }
});

export default router;
