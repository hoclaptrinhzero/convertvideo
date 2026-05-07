import { Router, type IRouter } from "express";
import multer from "multer";
import { speechToText } from "@workspace/integrations-openai-ai-server/audio";

const router: IRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

function detectFormat(mimetype: string, filename: string): "mp3" | "wav" | "webm" {
  const lower = (filename || "").toLowerCase();
  if (mimetype.includes("mp3") || lower.endsWith(".mp3")) return "mp3";
  if (mimetype.includes("wav") || lower.endsWith(".wav")) return "wav";
  if (mimetype.includes("webm") || lower.endsWith(".webm")) return "webm";
  if (mimetype.includes("mp4") || lower.endsWith(".mp4") || lower.endsWith(".m4a")) {
    return "mp3";
  }
  return "mp3";
}

router.post("/transcribe", upload.single("file"), async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Missing file" });
    return;
  }

  try {
    const fmt = detectFormat(file.mimetype, file.originalname);
    const text = await speechToText(file.buffer, fmt);
    res.json({ text });
  } catch (err) {
    req.log.error({ err }, "Transcription failed");
    res.status(500).json({ error: err instanceof Error ? err.message : "Unknown error" });
  }
});

export default router;
