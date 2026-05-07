import { Router, type IRouter } from "express";
import { textToSpeech } from "@workspace/integrations-openai-ai-server/audio";
import { VOICES } from "../lib/voices";

const router: IRouter = Router();

const VOICE_IDS = new Set(VOICES.map((v) => v.id));

router.post("/tts", async (req, res) => {
  const { text, voice } = req.body ?? {};
  if (typeof text !== "string" || text.trim().length === 0) {
    res.status(400).json({ error: "Missing text" });
    return;
  }
  const voiceId = typeof voice === "string" && VOICE_IDS.has(voice as never) ? voice : "nova";

  try {
    const buf = await textToSpeech(text.slice(0, 8000), voiceId as "nova", "mp3");
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Disposition", 'inline; filename="story.mp3"');
    res.send(buf);
  } catch (err) {
    req.log.error({ err }, "TTS failed");
    res.status(500).json({ error: err instanceof Error ? err.message : "Unknown error" });
  }
});

export default router;
