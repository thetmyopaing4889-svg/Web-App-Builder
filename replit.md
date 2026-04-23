# Myanmar AI Content Studio — Complete Project Reference

## What This App Is

A **personal TikTok content creation web app** for a single Burmese creator (Paing) making 3D chibi "fruit baby" characters with Myanmar cultural elements. Password-protected, mobile-first PWA. All AI APIs used are **free tier** — no paid subscriptions required.

**Live app:** deployed on Replit at `.replit.app` domain.
**Login password:** stored in `APP_PASSWORD` secret (value: `Paing@2511`).

---

## Monorepo Structure

```
workspace/
├── artifacts/
│   ├── api-server/          ← Express API backend (port 8080)
│   └── myanmar-ai-studio/   ← React + Vite frontend (served at /)
├── lib/
│   ├── api-spec/            ← OpenAPI 3.0 spec (source of truth)
│   ├── api-zod/             ← Zod schemas (generated from OpenAPI)
│   ├── api-client-react/    ← React hooks + fetch client (generated)
│   └── db/                  ← Drizzle ORM schema + client
```

**Key commands:**
```bash
pnpm --filter @workspace/api-spec run codegen   # Regenerate Zod + API hooks from openapi.yaml
pnpm --filter @workspace/db run push            # Push DB schema to PostgreSQL
pnpm run typecheck                               # TypeScript check across all packages
```

---

## API Server (`artifacts/api-server/`)

### Routes (`src/routes/`)

| File | Endpoints |
|------|-----------|
| `auth.ts` | `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` |
| `images.ts` | `POST /api/images/generate` |
| `gallery.ts` | `GET /api/gallery`, `DELETE /api/gallery/:id`, `PATCH /api/gallery/:id/favorite` |
| `characters.ts` | `GET /api/characters`, `POST /api/characters`, `PUT /api/characters/:id`, `DELETE /api/characters/:id` |
| `tts.ts` | `POST /api/tts/generate` |
| `templates.ts` | `GET /api/templates/fruits`, `GET /api/templates/costumes`, `GET /api/templates/scenes`, `GET /api/templates/festivals` |
| `videos.ts` | `POST /api/videos/generate` |
| `stats.ts` | `GET /api/stats/dashboard`, `GET /api/stats/recent` |
| `tools.ts` | `POST /api/tools/bg-remove`, `POST /api/tools/caption`, `POST /api/tools/upscale` |
| `proxy.ts` | `GET /api/proxy/download` — proxies external URLs for download |
| `health.ts` | `GET /api/healthz` |

### Authentication
- Cookie-session middleware — `SESSION_SECRET` env var
- Every route (except `/api/auth/login` and `/api/healthz`) requires valid session
- Password validated against `APP_PASSWORD` env var
- Production: `app.set("trust proxy", 1)` for correct cookie behavior

### Image Generation (`src/lib/imageGen.ts`)
Providers tried in priority order:
1. **Pollinations** — `https://image.pollinations.ai/prompt/...` (URL-based, no key, fastest)
2. **HuggingFace FLUX** — `FLUX.1-schnell` model, `HUGGING_FACE_TOKEN`, returns base64
3. **Gemini** — `gemini-2.0-flash-exp`, `GEMINI_API_KEY`, returns base64

Aspect ratio dimensions: `9:16 → 768×1365`, `1:1 → 768×768`, `16:9 → 1365×768`

### Video Generation (`src/routes/videos.ts`)
Three providers:
1. **kie.ai Kling 2.6** (`provider: "kie"`)
   - Auth: `KIE_API_KEY` header
   - `POST https://api.kie.ai/api/v1/kling/image2video` → poll `GET .../task/:taskId` until `status: "succeed"`
   - 9:16 portrait, 5 sec clips, ~2-3 min generation
2. **Magic Hour Kling 3.0** (`provider: "magichour"`)
   - Auth: `Bearer MAGIC_HOUR_API_KEY`
   - 3-step flow: `POST /v1/files/upload-urls` → PUT image to S3 signed URL → `POST /v1/image-to-video` → poll `GET /v1/image-to-video/:id`
   - 720p, 5 sec, ~2-4 min
3. **HuggingFace LTX-Video** (`provider: "huggingface"`)
   - Text-to-video free fallback, `HUGGING_FACE_TOKEN`

### Tools (`src/routes/tools.ts`)
**Background Removal:**
- `POST /api/tools/bg-remove` → HuggingFace RMBG-2.0 model
- Input: `{ imageUrl: string }` — downloads image, sends binary to HF, returns base64 PNG
- ~30-60 sec

**AI Caption:**
- `POST /api/tools/caption` → 3-tier fallback:
  1. Gemini Vision (`gemini-2.0-flash-lite` then `gemini-2.0-flash`) — uses inline image data
  2. Gemini text-only (if vision fails/quota) — uses `imagePrompt` text description
  3. Pollinations text API (`https://text.pollinations.ai/`) — always works, no quota
- Returns `{ caption: string, hashtags: string }` in Myanmar script
- Input: `{ imageUrl?: string, galleryItemId?: number, imagePrompt?: string }`

**Image Upscaling:**
- `POST /api/tools/upscale` → HuggingFace Real-ESRGAN model
- Input: `{ imageUrl: string }` — returns 4x upscaled base64 data URL
- ~1-2 min. Bearer `HUGGING_FACE_TOKEN`

### TTS (`src/routes/tts.ts`)
- `POST /api/tts/generate` → runs Python `edge-tts` via execFile
- Voices: `my-MM-NilarNeural` (female), `my-MM-ThihaNeural` (male)
- Returns `{ audioUrl: string }` — base64 WAV data URL
- edge-tts is a Python package; must be installed in environment

---

## Frontend (`artifacts/myanmar-ai-studio/`)

### Tech Stack
- React 18 + Vite + TypeScript
- Tailwind CSS v4 (NOTE: no `.dark{}` blocks — all colors in `:root`)
- Wouter (client-side routing)
- TanStack Query (server state)
- Auto-generated API hooks from `@workspace/api-client-react`

### Pages (`src/pages/`)

| Page | Route | Description |
|------|-------|-------------|
| `login.tsx` | `/login` | Password gate, auto-redirects if session active |
| `dashboard.tsx` | `/` | Stats (images/videos/favorites/today) + 4 quick actions + TikTok tip + recent gallery grid |
| `generate.tsx` | `/generate` | Image gen + 8 Quick Template chips + Cultural Templates dropdowns (fruit/costume/scene/festival) |
| `characters.tsx` | `/characters` | Character library CRUD — save fruit baby character profiles |
| `gallery.tsx` | `/gallery` | Filterable grid (all/image/video/favorites) + star button + Caption modal |
| `voice.tsx` | `/voice` | Myanmar TTS — type text, choose voice, play/download WAV |
| `video.tsx` | `/video` | Image-to-video — select from gallery, choose provider, submit + poll |
| `tools.tsx` | `/tools` | Background Removal (RMBG-2.0) + Image Upscaling 4x (Real-ESRGAN) |

### Quick Templates (generate.tsx)
8 pre-built Myanmar cultural prompts (static array, no API):
- Thingyan Festival 💦, Shwedagon Night ✨, Bagan Sunset 🏯, Tea Shop Vibes 🍵
- Light Festival 🕯️, Inle Lake 🚣, Street Market 🛒, Kachin Pride 💎

### Cultural Templates (from API `/api/templates/*`)
Dropdowns for: 10 fruits, 8 costumes, 8 scenes, 4 festivals → "Build Prompt" button combines them.

### Design System
- **Primary color:** Pagoda gold `#D4A843` (HSL 42 65% 55%)
- **Font:** Noto Sans Myanmar for `font-myanmar` class
- **Layout:** Mobile bottom nav (5 icons) + desktop left sidebar
- **Cards:** `bg-card/60 border border-border/50 rounded-2xl`
- **Tailwind v4 quirk:** No `@apply dark` or `.dark {}` — theme colors defined in `index.css` `:root` only

### PWA
- `public/manifest.webmanifest` — install prompt
- Meta tags in `index.html` for iOS/Android

---

## Database (`lib/db/`)

### Schema

**`gallery` table:**
```typescript
{
  id: serial (PK)
  type: text           // "image" | "video"
  url: text            // image URL or data URL or video URL
  prompt: text
  provider: text       // "pollinations" | "huggingface" | "gemini" | "kie" | "magichour"
  characterId: integer (FK → characters.id, nullable)
  isFavorite: boolean  // default false
  caption: text        // nullable — Burmese AI caption
  hashtags: text       // nullable — TikTok hashtags
  createdAt: timestamp
}
```

**`characters` table:**
```typescript
{
  id: serial (PK)
  name: text
  nameMm: text
  fruit: text
  costume: text
  personality: text
  promptDescription: text
  referenceImageUrl: text (nullable)
  createdAt: timestamp
}
```

### DB Push
```bash
pnpm --filter @workspace/db run push
```

---

## OpenAPI Spec Workflow

1. Edit `lib/api-spec/openapi.yaml` (source of truth)
2. Run `pnpm --filter @workspace/api-spec run codegen`
3. This regenerates:
   - `lib/api-zod/src/generated/` — Zod request/response schemas
   - `lib/api-client-react/src/generated/` — React Query hooks + fetch functions
4. Update API server route to use new schema
5. Restart API server workflow

---

## Secrets Required

| Secret | Used For |
|--------|----------|
| `APP_PASSWORD` | Login password (value: `Paing@2511`) |
| `SESSION_SECRET` | Cookie session encryption |
| `GEMINI_API_KEY` | AI caption generation (vision fallback) |
| `HUGGING_FACE_TOKEN` | FLUX image gen, LTX video, RMBG-2.0, Real-ESRGAN |
| `KIE_API_KEY` | kie.ai Kling 2.6 image-to-video |
| `MINIMAX_API_KEY` | (set but not used in current routes) |
| `AIMLAPI_KEY` | (set but credits exhausted on free tier, not used) |
| `FAL_API_KEY` | (set, fal.ai, not currently wired into image gen routes) |

---

## Known Issues & Quirks

1. **Gemini free tier quota:** `gemini-2.0-flash` has daily limits. Caption falls back to Pollinations text API automatically.
2. **HuggingFace cold start:** Models sometimes sleep and need ~30 sec warm-up before first request.
3. **SSL warning in production:** `pg` driver emits deprecation warning about SSL modes — cosmetic only, not an error.
4. **edge-tts Python dependency:** Must be available in PATH. TTS will 500 if Python/edge-tts not installed.
5. **Magic Hour signed URL expiry:** Upload URLs expire in ~5 min, so the whole flow must complete quickly.
6. **Tailwind v4:** Does NOT support `@apply dark:...` or `.dark {}` class — use CSS variables in `:root` only.
7. **Mobile download:** Uses `window.open("/api/proxy/download?url=...", "_blank")` not `<a download>` (iOS Safari compat).

---

## Phase 2 Features Not Yet Built

- **Auto-Storyboard** — generate a series of 4-6 connected images for a story arc
- **Voice Cloning** — clone a voice sample for personalized TTS

---

## For Future Agents

- Always run codegen after editing `openapi.yaml`
- Always run `db push` after editing `lib/db/src/schema/`
- Restart API server workflow after backend changes
- Test new API routes with `node -e "fetch(...).then(...)"` before UI work
- The app has a working deployed production version — test locally before deploying
- User speaks Burmese; respond in Burmese in chat but keep UI bilingual
