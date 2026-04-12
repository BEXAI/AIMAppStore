import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { clerkMiddleware, getAuth } from "@clerk/express";
import { CLERK_PROXY_PATH, clerkProxyMiddleware } from "./middlewares/clerkProxyMiddleware";
import { userSyncMiddleware } from "./middlewares/userSync";
import router from "./routes";
import robotsRouter from "./routes/robots";
import { logger } from "./lib/logger";

const app: Express = express();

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
  : true;
app.use(cors({ credentials: true, origin: allowedOrigins }));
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
    return auth?.userId ?? req.ip ?? "unknown";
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

app.use(robotsRouter);
app.use("/api", router);

export default app;
