import { Router, type IRouter } from "express";
import healthRouter from "./health";
import listingsRouter from "./listings";
import categoriesRouter from "./categories";
import starsRouter from "./stars";
import profilesRouter from "./profiles";
import statsRouter from "./stats";
import wikiRouter from "./wiki";

const router: IRouter = Router();

router.use(healthRouter);
router.use(listingsRouter);
router.use(categoriesRouter);
router.use(starsRouter);
router.use(profilesRouter);
router.use(statsRouter);
router.use(wikiRouter);

export default router;
