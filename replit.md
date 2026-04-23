# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Myanmar AI Content Studio

A personal TikTok content creation tool for a Burmese creator making 3D chibi fruit baby characters.

### Artifact: `myanmar-ai-studio` (web, at `/`)

**Frontend pages** (`artifacts/myanmar-ai-studio/src/pages/`):
- `login.tsx` — password gate (single-user, APP_PASSWORD env var)
- `dashboard.tsx` — stats (images/videos/favorites/today) + 4 quick action cards + TikTok tip + recent gallery
- `generate.tsx` — image generation with 3 providers + Quick Templates (8 pre-built Myanmar cultural prompts) + Cultural Templates dropdowns
- `characters.tsx` — character library CRUD
- `gallery.tsx` — filterable media gallery with favorites (star) + AI Caption modal
- `voice.tsx` — Myanmar TTS (edge-tts Nilar/Thiha Neural)
- `video.tsx` — image-to-video via HuggingFace LTX-Video
- `tools.tsx` — Background Removal (RMBG-2.0) + Image Upscaling 4x (Real-ESRGAN)

**Frontend features:**
- Dark theme with pagoda gold (#D4A843 / HSL 42 65% 55%) primary color
- Bilingual UI: English + Myanmar script throughout
- Noto Sans Myanmar font for Myanmar text
- Mobile-first with bottom nav on mobile, sidebar on desktop
- PWA support (manifest.webmanifest + meta tags)

### Artifact: `api-server` (API, at port 8080)

**Routes** (`artifacts/api-server/src/routes/`):
- `auth.ts` — cookie-session auth (POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout)
- `images.ts` — image generation with fallback chain: Pollinations → HuggingFace FLUX → Gemini
- `gallery.ts` — gallery CRUD with type/character filtering + PATCH /gallery/:id/favorite
- `characters.ts` — character CRUD (seeded with 3 initial characters)
- `tts.ts` — Myanmar TTS via edge-tts Python (my-MM-NilarNeural, my-MM-ThihaNeural)
- `templates.ts` — hardcoded cultural data: 10 fruits, 8 costumes, 8 scenes, 4 festivals
- `videos.ts` — HuggingFace LTX-Video + kie.ai Kling 2.6 + Magic Hour Kling 3.0 image-to-video
- `stats.ts` — dashboard stats (images/videos/characters/today/favorites) and recent activity
- `tools.ts` — POST /tools/bg-remove (HuggingFace RMBG-2.0), POST /tools/caption (Gemini vision → text → Pollinations fallback), POST /tools/upscale (HuggingFace Real-ESRGAN 4x)

**Image providers** (`artifacts/api-server/src/lib/imageGen.ts`):
1. `pollinations` — URL-based, no API key needed, fastest
2. `fal` — fal.ai FLUX.1-schnell via REST API (FAL_API_KEY), fastest quality
3. `huggingface` — FLUX.1-schnell, returns base64, stored as data URL
4. `gemini` — Gemini 2.0 flash preview image generation

**Video providers** (`artifacts/api-server/src/routes/videos.ts`):
1. `kie` — kie.ai Kling 2.6 image-to-video, portrait 9:16, 5-sec clips, async task polling (~2-3 min). Uses KIE_API_KEY.
2. `magichour` — Magic Hour AI Kling 3.0 image-to-video, 720p, 5-sec clips. 3-step: upload image to signed URL, submit job, poll (~2-4 min). Uses MAGIC_HOUR_API_KEY.
2. `huggingface` — LTX-Video via HuggingFace inference API (text-to-video, free fallback)

**Auth:** cookie-session with SESSION_SECRET env var, validated against APP_PASSWORD env var.

### Database schema (`lib/db/src/schema/`)
- `gallery` — id, userId, type, url, prompt, provider, characterId, characterName, metadata, createdAt
- `characters` — id, name, nameMm, fruit, costume, personality, promptDescription, referenceImageUrl, createdAt

### API spec
`lib/api-spec/openapi.yaml` — full OpenAPI 3.0 spec; run codegen to regenerate client hooks.

### Secrets required
- `APP_PASSWORD` — login password for the single-user app
- `GEMINI_API_KEY` — Google Gemini API key
- `HUGGING_FACE_TOKEN` — HuggingFace token for FLUX and LTX-Video
- `SESSION_SECRET` — cookie session secret
- `KIE_API_KEY` — kie.ai API key for Kling 2.6 image-to-video (free credits on signup)
- `MAGIC_HOUR_API_KEY` — Magic Hour AI key for Kling 3.0 image-to-video (400 free credits + 100/day)
- `AIMLAPI_KEY` — aimlapi.com key (added but credits exhausted on free tier)

### Known quirks
- Tailwind v4 does not support `@apply dark` or `.dark {}` blocks — all dark theme colors are in `:root`
- edge-tts is a Python package that runs via execFile shell command
- HuggingFace returns base64 image data which is stored as data URL in gallery
- `lib/api-zod/src/index.ts` only exports `./generated/api` (not `./generated/types`) to avoid duplicate export TS errors
