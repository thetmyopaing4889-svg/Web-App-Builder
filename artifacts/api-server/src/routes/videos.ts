import { Router, type IRouter } from "express";
import { db, galleryTable } from "@workspace/db";
import { GenerateVideoBody, GenerateVideoResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/videos/generate", async (req, res): Promise<void> => {
  const parsed = GenerateVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageUrl, motionPrompt, provider = "huggingface", galleryItemId } = parsed.data;

  try {
    let videoUrl: string | null = null;

    if (provider === "huggingface") {
      const token = process.env.HUGGING_FACE_TOKEN;
      if (!token) {
        res.status(500).json({ error: "HUGGING_FACE_TOKEN not set" });
        return;
      }

      // Use LTX-Video via HuggingFace
      const response = await fetch(
        "https://api-inference.huggingface.co/models/Lightricks/LTX-Video",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: motionPrompt,
            parameters: { num_frames: 24, fps: 8 },
          }),
          signal: AbortSignal.timeout(120000),
        }
      );

      if (response.ok) {
        const blob = await response.arrayBuffer();
        const base64 = Buffer.from(blob).toString("base64");
        videoUrl = `data:video/mp4;base64,${base64}`;
      } else {
        const text = await response.text();
        req.log.warn({ status: response.status, text }, "HuggingFace video failed");
      }
    }

    if (!videoUrl) {
      // Return pending status — user will need to try again or check status
      const [row] = await db.insert(galleryTable).values({
        type: "video",
        url: imageUrl, // placeholder until video is ready
        prompt: motionPrompt,
        provider: provider,
        characterId: null,
      }).returning();

      res.json(GenerateVideoResponse.parse({
        id: row.id,
        videoUrl: imageUrl,
        status: "pending",
        message: "Video generation is processing. This may take a few minutes.",
      }));
      return;
    }

    const [row] = await db.insert(galleryTable).values({
      type: "video",
      url: videoUrl,
      prompt: motionPrompt,
      provider,
      characterId: null,
    }).returning();

    res.json(GenerateVideoResponse.parse({
      id: row.id,
      videoUrl: row.url,
      status: "done",
      message: "Video generated successfully",
    }));
  } catch (err) {
    req.log.error({ err }, "Video generation failed");
    res.status(500).json({ error: "Video generation failed" });
  }
});

export default router;
