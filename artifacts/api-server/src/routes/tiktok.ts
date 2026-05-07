import { Router, type IRouter } from "express";
import { ExtractTiktokBody } from "@workspace/api-zod";
import { speechToText } from "@workspace/integrations-openai-ai-server/audio";

const router: IRouter = Router();

type TikwmResponse = {
  code: number;
  msg?: string;
  data?: {
    id: string;
    title: string;
    play: string;
    wmplay?: string;
    cover: string;
    music: string;
    author: { unique_id: string; nickname: string };
  };
};

router.post("/tiktok/extract", async (req, res) => {
  const parsed = ExtractTiktokBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }

  try {
    const apiRes = await fetch("https://www.tikwm.com/api/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ url: parsed.data.url, hd: "1" }).toString(),
    });

    if (!apiRes.ok) {
      throw new Error(`TikTok API returned ${apiRes.status}`);
    }

    const json = (await apiRes.json()) as TikwmResponse;
    if (json.code !== 0 || !json.data) {
      throw new Error(json.msg || "Không tải được video TikTok");
    }

    const data = json.data;

    // Download audio (music) for transcription. Use mp3 endpoint.
    let transcript = "";
    try {
      const audioUrl = data.music || data.play;
      const audioRes = await fetch(audioUrl);
      if (audioRes.ok) {
        const arr = await audioRes.arrayBuffer();
        const buf = Buffer.from(arr);
        const fmt = audioUrl.includes(".mp3") || data.music ? "mp3" : "mp4";
        transcript = await speechToText(buf, fmt as "mp3" | "wav" | "webm");
      }
    } catch (err) {
      req.log.warn({ err }, "Transcription failed, returning caption only");
    }

    res.json({
      caption: data.title || "",
      transcript: transcript || "",
      videoUrl: data.play,
      coverUrl: data.cover,
      title: data.title || "",
      author: data.author?.nickname || data.author?.unique_id || "",
    });
  } catch (err) {
    req.log.error({ err }, "TikTok extract failed");
    res.status(500).json({ error: err instanceof Error ? err.message : "Unknown error" });
  }
});

export default router;
