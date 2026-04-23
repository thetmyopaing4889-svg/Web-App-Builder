import { Router, type IRouter } from "express";
import { db, galleryTable, charactersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GenerateImageBody,
  GenerateImageResponse,
} from "@workspace/api-zod";
import {
  generateWithPollinations,
  generateWithHuggingFace,
  generateWithGemini,
  generateWithFal,
  getDimensions,
} from "../lib/imageGen";

const router: IRouter = Router();

router.post("/images/generate", async (req, res): Promise<void> => {
  const parsed = GenerateImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prompt, provider = "pollinations", characterId, width = 1024, height = 1024, aspectRatio = "1:1" } = parsed.data;

  // Build full prompt with character context
  let fullPrompt = prompt;
  if (characterId) {
    const [character] = await db.select().from(charactersTable).where(eq(charactersTable.id, characterId));
    if (character) {
      fullPrompt = `${character.promptDescription}, ${prompt}`;
    }
  }

  const dims = getDimensions(aspectRatio ?? "1:1", Math.max(width ?? 1024, height ?? 1024));

  let result;
  try {
    if (provider === "huggingface") {
      result = await generateWithHuggingFace(fullPrompt, dims.width, dims.height);
    } else if (provider === "gemini") {
      result = await generateWithGemini(fullPrompt);
    } else if (provider === "fal") {
      result = await generateWithFal(fullPrompt, dims.width, dims.height);
    } else {
      result = await generateWithPollinations(fullPrompt, dims.width, dims.height);
    }
  } catch (err) {
    req.log.warn({ err, provider }, "Primary provider failed, falling back to pollinations");
    try {
      result = await generateWithPollinations(fullPrompt, dims.width, dims.height);
    } catch (fallbackErr) {
      req.log.error({ err: fallbackErr }, "Fallback also failed");
      res.status(500).json({ error: "Image generation failed" });
      return;
    }
  }

  // Save to gallery
  const [row] = await db.insert(galleryTable).values({
    type: "image",
    url: result.url,
    prompt: fullPrompt,
    provider: result.provider,
    characterId: characterId ?? null,
  }).returning();

  res.json(GenerateImageResponse.parse({
    id: row.id,
    imageUrl: row.url,
    prompt: row.prompt,
    provider: row.provider,
    createdAt: row.createdAt.toISOString(),
  }));
});

export default router;
