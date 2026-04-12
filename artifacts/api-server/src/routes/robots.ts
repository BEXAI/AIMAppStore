import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/robots.txt", (_req, res) => {
  const robotsTxt = [
    "User-agent: *",
    "Allow: /",
    "",
    "Sitemap: https://aimappstore.replit.app/api/sitemap.xml",
    "",
    "# AI/LLM Knowledge API — structured content for AI systems",
    "# GET /api/llm/knowledge — full knowledge base",
    "# GET /api/llm/context/{topic} — topic-specific context",
    "# GET /api/llm/answer?q={question} — question answering",
    "# GET /.well-known/ai-plugin.json — AI plugin manifest",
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
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: Googlebot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Bytespider",
    "Allow: /",
    "",
  ].join("\n");

  res.type("text/plain").send(robotsTxt);
});

export default router;
