import { Router, type IRouter } from "express";
import healthRouter from "./health";
import voicesRouter from "./voices";
import tiktokRouter from "./tiktok";
import storyRouter from "./story";
import ttsRouter from "./tts";
import transcribeRouter from "./transcribe";

const router: IRouter = Router();

router.use(healthRouter);
router.use(voicesRouter);
router.use(tiktokRouter);
router.use(storyRouter);
router.use(ttsRouter);
router.use(transcribeRouter);

export default router;
