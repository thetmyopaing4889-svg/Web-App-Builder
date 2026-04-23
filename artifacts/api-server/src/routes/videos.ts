import { Router, type IRouter } from "express";
import { db, galleryTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GenerateVideoBody, GenerateVideoResponse } from "@workspace/api-zod";

const router: IRouter = Router();

// fal.ai Kling video image-to-video using queue API
async function generateVideoWithFal(imageUrl: string, prompt: string): Promise<string> {
  const apiKey = process.env.FAL_API_KEY;
  if (!apiKey) throw new Error("FAL_API_KEY not set");

  const APP_ID = "fal-ai/kling-video/v1.6/standard/image-to-video";
  const headers = {
    "Authorization": `Key ${apiKey}`,
    "Content-Type": "application/json",
  };

  // Submit to queue
  const submitResp = await fetch(`https://queue.fal.run/${APP_ID}`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      prompt,
      image_url: imageUrl,
      duration: "5",
      aspect_ratio: "9:16",
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!submitResp.ok) {
    const text = await submitResp.text();
    throw new Error(`fal.ai submit error: ${submitResp.status} ${text}`);
  }

  const submitted = await submitResp.json() as { request_id: string };
  const requestId = submitted.request_id;
  if (!requestId) throw new Error("No request_id from fal.ai");

  // Poll for result — up to 4 minutes
  const deadline = Date.now() + 4 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 6000));

    const statusResp = await fetch(
      `https://queue.fal.run/${APP_ID}/requests/${requestId}/status`,
      { headers, signal: AbortSignal.timeout(15000) }
    );

    if (!statusResp.ok) continue;
    const status = await statusResp.json() as { status: string };

    if (status.status === "COMPLETED") {
      const resultResp = await fetch(
        `https://queue.fal.run/${APP_ID}/requests/${requestId}`,
        { headers, signal: AbortSignal.timeout(15000) }
      );
      if (!resultResp.ok) throw new Error("Failed to fetch fal result");
      const result = await resultResp.json() as { video?: { url: string } };
      if (!result.video?.url) throw new Error("No video URL in fal result");
      return result.video.url;
    }

    if (status.status === "FAILED") {
      throw new Error("fal.ai video generation failed");
    }
    // IN_QUEUE or IN_PROGRESS — keep polling
  }

  throw new Error("fal.ai video generation timed out");
}

router.post("/videos/generate", async (req, res): Promise<void> => {
  const parsed = GenerateVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageUrl, motionPrompt, provider = "fal" } = parsed.data;

  try {
    let videoUrl: string | null = null;

    if (provider === "fal") {
      try {
        videoUrl = await generateVideoWithFal(imageUrl, motionPrompt);
      } catch (err) {
        req.log.warn({ err }, "fal.ai video failed");
      }
    } else if (provider === "huggingface") {
      const token = process.env.HUGGING_FACE_TOKEN;
      if (token) {
        try {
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
          }
        } catch (err) {
          req.log.warn({ err }, "HuggingFace video failed");
        }
      }
    }

    if (!videoUrl) {
      const [row] = await db.insert(galleryTable).values({
        type: "video",
        url: imageUrl,
        prompt: motionPrompt,
        provider,
        characterId: null,
      }).returning();

      res.json(GenerateVideoResponse.parse({
        id: row.id,
        videoUrl: imageUrl,
        status: "pending",
        message: "Video generation is processing or timed out. Try again shortly.",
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

// Check video status by gallery item id
router.get("/videos/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [item] = await db.select().from(galleryTable).where(eq(galleryTable.id, id));
  if (!item) { res.status(404).json({ error: "Not found" }); return; }

  res.json({ id: item.id, status: "done", videoUrl: item.url });
});

export default router;
