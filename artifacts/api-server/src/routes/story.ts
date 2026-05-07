import { Router, type IRouter } from "express";
import { GenerateStoryBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const lengthGuide = {
  short: "khoảng 200-350 từ",
  medium: "khoảng 500-800 từ",
  long: "khoảng 1000-1500 từ",
} as const;

router.post("/story/generate", async (req, res) => {
  const parsed = GenerateStoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }

  const { topic, description, sourceText, language, length, style } = parsed.data;
  const langName = language === "en" ? "English" : "Vietnamese (tiếng Việt)";
  const lenGuide = lengthGuide[length as keyof typeof lengthGuide] ?? lengthGuide.medium;

  const systemPrompt = `Bạn là một biên kịch kể chuyện chuyên viết truyện audio ngắn cuốn hút, dễ nghe, có cảm xúc, phù hợp cho TikTok / podcast. Luôn trả về JSON đúng định dạng yêu cầu.`;

  const userPrompt = `Hãy viết một câu chuyện audio mới bằng ${langName}.
- Chủ đề: ${topic}
- Mô tả / yêu cầu thêm: ${description}
- Phong cách: ${style || "tự nhiên, lôi cuốn, dễ kể bằng giọng nói"}
- Độ dài: ${lenGuide}
${sourceText ? `\nTham khảo / dựa trên nội dung gốc dưới đây (viết lại theo cách riêng, KHÔNG sao chép nguyên văn):\n"""\n${sourceText.slice(0, 4000)}\n"""` : ""}

Yêu cầu:
- Viết liền mạch như đang kể chuyện, không dùng tiêu đề chương, không markdown.
- Mở đầu phải hook người nghe trong 2 câu đầu.
- Có cao trào và kết thúc gọn gàng.
- Trả về JSON: { "title": "...", "story": "..." }`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content || "{}";
    let parsedJson: { title?: string; story?: string };
    try {
      parsedJson = JSON.parse(content);
    } catch {
      parsedJson = { title: topic, story: content };
    }

    res.json({
      title: parsedJson.title || topic,
      story: parsedJson.story || "",
    });
  } catch (err) {
    req.log.error({ err }, "Story generation failed");
    res.status(500).json({ error: err instanceof Error ? err.message : "Unknown error" });
  }
});

export default router;
