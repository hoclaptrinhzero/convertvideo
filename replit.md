# AI Story Studio

## Overview

Web app tiếng Việt biến video TikTok / file MP3 / video thành truyện audio bằng AI. Ba tab:
1. Tải video TikTok, trích xuất giọng + caption, viết lại thành truyện mới bằng AI.
2. Văn bản → giọng nói (TTS) với 6 giọng nam/nữ.
3. Tải MP3 hoặc video lên, trích xuất văn bản (Whisper), rồi cũng viết lại thành truyện.

## Stack

- pnpm workspace monorepo (Node 24, TypeScript 5.9)
- Frontend: React + Vite ở `artifacts/ai-story-studio` (preview path `/`)
- Backend: Express 5 ở `artifacts/api-server` (preview path `/api`)
- AI: OpenAI qua Replit AI Integrations (gpt-5.4 cho story, gpt-4o-mini-transcribe cho STT, gpt-audio cho TTS)
- TikTok download: tikwm.com public API

## Key Endpoints

- `POST /api/tiktok/extract` — body `{ url }` → `{ caption, transcript, videoUrl, coverUrl, title, author }`
- `POST /api/story/generate` — body `{ topic, description, sourceText?, language, length, style? }` → `{ title, story }`
- `GET  /api/voices` — danh sách giọng TTS
- `POST /api/tts` — body `{ text, voice }` → `audio/mpeg` binary
- `POST /api/transcribe` — multipart `file` → `{ text }`

## Commands

- `pnpm run typecheck`
- `pnpm --filter @workspace/api-spec run codegen` sau mỗi lần đổi `lib/api-spec/openapi.yaml`
