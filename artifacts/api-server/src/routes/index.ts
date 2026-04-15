import { Router, type IRouter } from "express";
import healthRouter from "./health";
import listingsRouter from "./listings";
import categoriesRouter from "./categories";
import starsRouter from "./stars";
import profilesRouter from "./profiles";
import accountRouter from "./account";
import statsRouter from "./stats";
import wikiRouter from "./wiki";
import spacesRouter from "./spaces";
import glossaryRouter from "./glossary";
import sitemapRouter from "./sitemap";
import llmRouter from "./llm";
import adminRouter from "./admin";
import seoRouter from "./seo";

const router: IRouter = Router();

router.use(healthRouter);
router.use(listingsRouter);
router.use(categoriesRouter);
router.use(starsRouter);
router.use(profilesRouter);
router.use(accountRouter);
router.use(statsRouter);
router.use(wikiRouter);
router.use(spacesRouter);
router.use(glossaryRouter);
router.use(sitemapRouter);
router.use(llmRouter);
router.use(adminRouter);
router.use(seoRouter);

export default router;
