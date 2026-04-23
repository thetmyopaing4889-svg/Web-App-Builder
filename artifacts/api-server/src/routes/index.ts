import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import imagesRouter from "./images";
import galleryRouter from "./gallery";
import charactersRouter from "./characters";
import ttsRouter from "./tts";
import templatesRouter from "./templates";
import videosRouter from "./videos";
import statsRouter from "./stats";
import proxyRouter from "./proxy";
import toolsRouter from "./tools";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(imagesRouter);
router.use(galleryRouter);
router.use(charactersRouter);
router.use(ttsRouter);
router.use(templatesRouter);
router.use(videosRouter);
router.use(statsRouter);
router.use(proxyRouter);
router.use(toolsRouter);

export default router;
