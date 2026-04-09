import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/robots.txt", (_req, res) => {
  const robotsTxt = [
    "User-agent: *",
    "Allow: /",
    "",
    "Sitemap: https://aimappstore.replit.app/api/sitemap.xml",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ChatGPT-User",
    "Allow: /",
    "",
    "User-agent: Claude-Web",
    "Allow: /",
    "",
    "User-agent: Googlebot",
    "Allow: /",
    "",
  ].join("\n");

  res.type("text/plain").send(robotsTxt);
});

export default router;
