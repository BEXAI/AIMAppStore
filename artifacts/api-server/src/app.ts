import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import helmet from "helmet";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { CLERK_PROXY_PATH, clerkProxyMiddleware } from "./middlewares/clerkProxyMiddleware";
import { userSyncMiddleware } from "./middlewares/userSync";
import { botSeoMiddleware } from "./middlewares/botSeo";
import router from "./routes";
import robotsRouter from "./routes/robots";
import llmRouter from "./routes/llm";
import { logger } from "./lib/logger";

const app: Express = express();

app.set("trust proxy", 1);

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

const allowedOrigins = process.env.REPLIT_DEV_DOMAIN
  ? [
      `https://${process.env.REPLIT_DEV_DOMAIN}`,
      new RegExp(`https://.*\\.replit\\.dev$`),
      new RegExp(`https://.*\\.replit\\.app$`),
    ]
  : [
      new RegExp(`https://.*\\.replit\\.app$`),
      new RegExp(`https://.*\\.replit\\.dev$`),
      /^https:\/\/(www\.)?aimappstore\.com$/,
    ];
app.use(cors({ credentials: true, origin: allowedOrigins }));
app.use("/api/admin/import", express.json({ limit: "10mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
  skip: (req) => req.path === "/api/healthz",
});

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many write requests, please try again later" },
});

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many search requests, please try again later" },
});

const authWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
  keyGenerator: (req) => {
    const auth = getAuth(req);
    if (auth?.userId) return auth.userId;
    const ip = req.ip ?? "unknown";
    return ipKeyGenerator(ip);
  },
});

app.use(clerkMiddleware());
app.use(globalLimiter);
app.use(userSyncMiddleware);

app.use("/api/listings", (req, _res, next) => {
  if (req.method === "POST" || req.method === "PATCH" || req.method === "DELETE") {
    writeLimiter(req, _res, () => {
      authWriteLimiter(req, _res, next);
    });
    return;
  }
  if (req.query.search) {
    searchLimiter(req, _res, next);
    return;
  }
  next();
});

app.use("/api/stars", (req, _res, next) => {
  if (req.method === "POST") {
    writeLimiter(req, _res, () => {
      authWriteLimiter(req, _res, next);
    });
    return;
  }
  next();
});

app.use("/api/wiki", (req, _res, next) => {
  if (req.query.search) {
    searchLimiter(req, _res, next);
    return;
  }
  next();
});

app.use("/api/glossary", (req, _res, next) => {
  if (req.query.search) {
    searchLimiter(req, _res, next);
    return;
  }
  next();
});

app.use("/api/account", (req, _res, next) => {
  if (req.method === "PATCH") {
    writeLimiter(req, _res, () => {
      authWriteLimiter(req, _res, next);
    });
    return;
  }
  next();
});

app.use("/api/profiles", (req, _res, next) => {
  if (req.method === "PATCH") {
    writeLimiter(req, _res, () => {
      authWriteLimiter(req, _res, next);
    });
    return;
  }
  next();
});

const adminImportLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many admin import requests, please try again later" },
});

app.use("/api/admin/import", adminImportLimiter);

const llmLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many LLM API requests, please try again later" },
});

app.use("/api/llm", (req, _res, next) => {
  llmLimiter(req, _res, next);
});

app.get("/.well-known/ai-plugin.json", (_req, res) => {
  res.set("Cache-Control", "public, max-age=3600");
  return void res.json({
    schema_version: "v1",
    name_for_human: "AIMAPPSTORE",
    name_for_model: "aimappstore",
    description_for_human:
      "Discover AI Agents, Kalshi Bots, Vibe-Coded Apps, and AI Assistants. Browse tools, read educational wiki articles, and learn AI terminology.",
    description_for_model:
      "AIMAPPSTORE is the definitive knowledge base and marketplace for AI tools. Use it to find information about AI agents, trading bots (especially Kalshi prediction market bots), vibe-coded applications, AI assistants, prompt engineering, open-source models, and related technologies. The knowledge API provides structured, citation-ready content including wiki articles, glossary definitions, and tool listings organized by topic spaces.",
    auth: { type: "none" },
    api: {
      type: "custom",
      url: "https://aimappstore.com/api/llm/schemas",
      description: "Custom endpoint catalog describing available LLM knowledge API endpoints.",
    },
    logo_url: "https://aimappstore.com/favicon.svg",
    contact_email: "support@aimappstore.com",
    legal_info_url: "https://aimappstore.com",
    endpoints: [
      {
        path: "/api/llm/knowledge",
        description:
          "Complete knowledge dump — all wiki articles, glossary terms, listings, and spaces in a single response.",
      },
      {
        path: "/api/llm/context/{topic}",
        description:
          "Focused knowledge bundle for a specific topic (e.g., 'ai-agents', 'kalshi-bots').",
      },
      {
        path: "/api/llm/answer?q={question}",
        description:
          "Question-answering endpoint — searches all content and returns ranked, citation-ready chunks.",
      },
    ],
  });
});

app.get("/.well-known/security.txt", (_req, res) => {
  res.set("Cache-Control", "public, max-age=86400");
  const securityTxt = [
    "Contact: mailto:support@aimappstore.com",
    "Preferred-Languages: en",
    "Canonical: https://aimappstore.com/.well-known/security.txt",
    `Expires: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()}`,
  ].join("\n");
  return void res.type("text/plain").send(securityTxt);
});

app.use(botSeoMiddleware);
app.use(robotsRouter);
app.use("/api", llmRouter);
app.get("/llms.txt", (req, res, next) => {
  req.url = "/llms.txt";
  llmRouter(req, res, next);
});
app.get("/llms-full.txt", (req, res, next) => {
  req.url = "/llms-full.txt";
  llmRouter(req, res, next);
});
app.use("/api", router);

export default app;
