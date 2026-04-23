import { Router, type IRouter } from "express";
import { db, galleryTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getGeminiKeys } from "../lib/geminiKeys";

const router: IRouter = Router();

// ──────────────────────────────────────────────────────────────────────────────
// POST /tools/bg-remove — Background Removal using HuggingFace RMBG-2.0
// ──────────────────────────────────────────────────────────────────────────────
router.post("/tools/bg-remove", async (req, res): Promise<void> => {
  const { imageUrl } = req.body as { imageUrl?: string };
  if (!imageUrl) {
    res.status(400).json({ error: "imageUrl is required" });
    return;
  }

  const token = process.env.HUGGING_FACE_TOKEN;
  if (!token) {
    res.status(500).json({ error: "HUGGING_FACE_TOKEN not set" });
    return;
  }

  try {
    // Download source image
    const imgResp = await fetch(imageUrl, { signal: AbortSignal.timeout(30000) });
    if (!imgResp.ok) throw new Error(`Failed to fetch image: ${imgResp.status}`);
    const imgBuffer = await imgResp.arrayBuffer();

    // Send to RMBG-2.0
    const hfResp = await fetch(
      "https://api-inference.huggingface.co/models/briaai/RMBG-2.0",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/octet-stream",
        },
        body: imgBuffer,
        signal: AbortSignal.timeout(120000),
      }
    );

    if (!hfResp.ok) {
      const errText = await hfResp.text();
      throw new Error(`RMBG-2.0 error: ${hfResp.status} ${errText.slice(0, 200)}`);
    }

    const resultBuffer = await hfResp.arrayBuffer();
    const base64 = Buffer.from(resultBuffer).toString("base64");
    const dataUrl = `data:image/png;base64,${base64}`;

    res.json({ imageUrl: dataUrl, message: "Background removed successfully" });
  } catch (err) {
    req.log.error({ err }, "Background removal failed");
    res.status(500).json({ error: "Background removal failed. Please try again." });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// POST /tools/caption — Auto-Caption + Hashtags using Gemini (vision or text)
// ──────────────────────────────────────────────────────────────────────────────
function parseCaptionJson(rawText: string): { caption: string; hashtags: string } | null {
  const jsonMatch = rawText.match(/\{[\s\S]*?\}/);
  if (!jsonMatch) return null;
  try {
    const parsed = JSON.parse(jsonMatch[0]) as { caption?: string; hashtags?: string };
    if (!parsed.caption || !parsed.hashtags) return null;
    return { caption: parsed.caption, hashtags: parsed.hashtags };
  } catch {
    return null;
  }
}

async function callGeminiCaption(
  parts: Array<Record<string, unknown>>,
  model = "gemini-2.0-flash-lite"
): Promise<{ caption: string; hashtags: string } | null> {
  const keys = getGeminiKeys();
  if (keys.length === 0) return null;

  for (const geminiKey of keys) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { temperature: 0.9, maxOutputTokens: 400 },
          }),
          signal: AbortSignal.timeout(25000),
        }
      );
      if (!resp.ok) continue; // quota / error → try next key
      const data = await resp.json() as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const parsed = parseCaptionJson(rawText);
      if (parsed) return parsed;
    } catch {
      continue;
    }
  }
  return null;
}

async function callPollinationsCaption(promptContent: string): Promise<{ caption: string; hashtags: string } | null> {
  try {
    const resp = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai",
        messages: [
          {
            role: "system",
            content: "You are a Burmese TikTok content expert. Always respond with valid JSON only.",
          },
          { role: "user", content: promptContent },
        ],
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!resp.ok) return null;
    const rawText = await resp.text();
    return parseCaptionJson(rawText);
  } catch {
    return null;
  }
}

router.post("/tools/caption", async (req, res): Promise<void> => {
  const { imageUrl, galleryItemId, imagePrompt } = req.body as {
    imageUrl?: string;
    galleryItemId?: number;
    imagePrompt?: string;
  };

  if (!imageUrl && !imagePrompt) {
    res.status(400).json({ error: "imageUrl or imagePrompt is required" });
    return;
  }

  const basePromptText = `You are a Burmese TikTok content creator making 3D chibi fruit baby character content with Myanmar cultural elements.

Generate:
1. A catchy Burmese (Myanmar script) TikTok caption — 1-3 short sentences, fun and engaging. Mix Myanmar + English ok.
2. 8-10 TikTok hashtags mixing Burmese/English: include tags like #မြန်မာ #chibi #fruittok #3dart

Return ONLY valid JSON:
{"caption": "Myanmar caption here", "hashtags": "#tag1 #tag2 #tag3 #tag4 #tag5 #tag6 #tag7 #tag8"}`;

  try {
    let result: { caption: string; hashtags: string } | null = null;

    // Try vision first if image URL is provided — rotates through all Gemini keys automatically
    if (imageUrl) {
      try {
        const imgResp = await fetch(imageUrl, { signal: AbortSignal.timeout(15000) });
        if (imgResp.ok) {
          const imgBuffer = await imgResp.arrayBuffer();
          const base64 = Buffer.from(imgBuffer).toString("base64");
          const mimeType = imgResp.headers.get("content-type") ?? "image/jpeg";

          const visionParts = [
            { text: `${basePromptText}\n\nLook at this character image:` },
            { inline_data: { mime_type: mimeType, data: base64 } },
          ];

          // Try flash-lite first (lower quota usage), then fall back to flash
          result = await callGeminiCaption(visionParts, "gemini-2.0-flash-lite")
            ?? await callGeminiCaption(visionParts, "gemini-2.0-flash");
        }
      } catch {
        // Vision failed — will fall through to text-only
      }
    }

    // Fall back to text-only generation using the prompt description
    const description = imagePrompt ?? "3D chibi fruit baby character with Myanmar cultural elements";
    if (!result) {
      const textParts = [
        { text: `${basePromptText}\n\nCharacter description: "${description}"` },
      ];
      result = await callGeminiCaption(textParts, "gemini-2.0-flash-lite")
        ?? await callGeminiCaption(textParts, "gemini-2.0-flash");
    }

    // Final fallback: Pollinations free text API (no quota limit)
    if (!result) {
      const pollinationsPrompt = `${basePromptText}\n\nCharacter description: "${description}"`;
      result = await callPollinationsCaption(pollinationsPrompt);
    }

    if (!result) throw new Error("All AI providers failed for caption generation");

    // Persist to gallery item if id provided
    if (galleryItemId) {
      await db.update(galleryTable)
        .set({ caption: result.caption, hashtags: result.hashtags })
        .where(eq(galleryTable.id, galleryItemId));
    }

    res.json({ caption: result.caption, hashtags: result.hashtags });
  } catch (err) {
    req.log.error({ err }, "Caption generation failed");
    res.status(500).json({ error: "Caption generation failed. Please try again." });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// POST /tools/upscale — Upscale image using HuggingFace Real-ESRGAN
// ──────────────────────────────────────────────────────────────────────────────
router.post("/tools/upscale", async (req, res): Promise<void> => {
  const { imageUrl } = req.body as { imageUrl?: string };
  if (!imageUrl) {
    res.status(400).json({ error: "imageUrl is required" });
    return;
  }

  const hfToken = process.env.HUGGING_FACE_TOKEN;
  if (!hfToken) {
    res.status(500).json({ error: "HUGGING_FACE_TOKEN not set" });
    return;
  }

  try {
    // Download the source image
    const imgResp = await fetch(imageUrl, { signal: AbortSignal.timeout(20000) });
    if (!imgResp.ok) throw new Error(`Failed to fetch image: ${imgResp.status}`);
    const imgBuffer = await imgResp.arrayBuffer();

    // Try Real-ESRGAN on HuggingFace
    const hfResp = await fetch(
      "https://api-inference.huggingface.co/models/ai-forever/Real-ESRGAN",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${hfToken}`,
          "Content-Type": "application/octet-stream",
        },
        body: imgBuffer,
        signal: AbortSignal.timeout(90000),
      }
    );

    if (!hfResp.ok) {
      const errText = await hfResp.text();
      throw new Error(`HuggingFace error: ${hfResp.status} ${errText.slice(0, 200)}`);
    }

    const resultBuffer = await hfResp.arrayBuffer();
    const contentType = hfResp.headers.get("content-type") ?? "image/png";
    const base64 = Buffer.from(resultBuffer).toString("base64");
    const dataUrl = `data:${contentType};base64,${base64}`;

    res.json({ imageUrl: dataUrl, message: "Image upscaled 4x successfully" });
  } catch (err) {
    req.log.error({ err }, "Upscale failed");
    res.status(500).json({ error: "Upscaling failed. Please try again." });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /gallery/:id/favorite — Toggle favorite
// ──────────────────────────────────────────────────────────────────────────────
router.patch("/gallery/:id/favorite", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [item] = await db.select().from(galleryTable).where(eq(galleryTable.id, id));
  if (!item) { res.status(404).json({ error: "Not found" }); return; }

  const [updated] = await db.update(galleryTable)
    .set({ isFavorite: !item.isFavorite })
    .where(eq(galleryTable.id, id))
    .returning();

  res.json({ id: updated.id, isFavorite: updated.isFavorite });
});

export default router;
