import { Router, type IRouter } from "express";
import { ListVoicesResponse } from "@workspace/api-zod";
import { VOICES } from "../lib/voices";

const router: IRouter = Router();

router.get("/voices", (_req, res) => {
  const data = ListVoicesResponse.parse({ voices: VOICES });
  res.json(data);
});

export default router;
