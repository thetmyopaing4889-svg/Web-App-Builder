import { Router, type IRouter } from "express";
import { db, galleryTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GenerateVideoBody, GenerateVideoResponse } from "@workspace/api-zod";

const router: IRouter = Router();

// kie.ai Kling 2.6 image-to-video
async function generateVideoWithKie(imageUrl: string, prompt: string): Promise<string> {
  const apiKey = process.env.KIE_API_KEY;
  if (!apiKey) throw new Error("KIE_API_KEY not set");

  const headers = {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  // Submit task
  const submitResp = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: "kling-2.6/image-to-video",
      input: {
        prompt,
        image_urls: [imageUrl],
        aspect_ratio: "portrait",
        duration: "5",
        mode: "std",
        sound: false,
      },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!submitResp.ok) {
    const text = await submitResp.text();
    throw new Error(`kie.ai submit error: ${submitResp.status} ${text}`);
  }

  const submitted = await submitResp.json() as { code: number; msg: string; data?: { taskId: string } };
  if (submitted.code !== 200 || !submitted.data?.taskId) {
    throw new Error(`kie.ai task error: ${submitted.msg}`);
  }

  const taskId = submitted.data.taskId;

  // Poll for result — up to 5 minutes
  const deadline = Date.now() + 5 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 8000));

    const statusResp = await fetch(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`,
      { headers, signal: AbortSignal.timeout(15000) }
    );

    if (!statusResp.ok) continue;

    const status = await statusResp.json() as {
      code: number;
      data?: {
        state: string;
        resultJson?: string;
        failMsg?: string;
      };
    };

    if (status.code !== 200 || !status.data) continue;

    const { state, resultJson, failMsg } = status.data;

    if (state === "success" && resultJson) {
      const result = JSON.parse(resultJson) as {
        resultUrls?: string[];
        videos?: Array<{ url: string }>;
        url?: string;
      };
      const videoUrl = result.resultUrls?.[0] ?? result.videos?.[0]?.url ?? result.url;
      if (!videoUrl) throw new Error("No video URL in kie.ai result");
      return videoUrl;
    }

    if (state === "failed" || state === "error") {
      throw new Error(`kie.ai task failed: ${failMsg ?? state}`);
    }
    // waiting / processing — keep polling
  }

  throw new Error("kie.ai video generation timed out");
}

// Magic Hour AI — Kling 3.0 image-to-video
async function generateVideoWithMagicHour(imageUrl: string, prompt: string): Promise<string> {
  const apiKey = process.env.MAGIC_HOUR_API_KEY;
  if (!apiKey) throw new Error("MAGIC_HOUR_API_KEY not set");

  const authHeaders = {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  // Step 1: Get a pre-signed upload URL from Magic Hour
  const uploadUrlResp = await fetch("https://api.magichour.ai/v1/files/upload-urls", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ items: [{ extension: "jpg", type: "image" }] }),
    signal: AbortSignal.timeout(15000),
  });

  if (!uploadUrlResp.ok) {
    const text = await uploadUrlResp.text();
    throw new Error(`Magic Hour upload-urls error: ${uploadUrlResp.status} ${text}`);
  }

  const uploadData = await uploadUrlResp.json() as {
    items: Array<{ upload_url: string; file_path: string; expires_at: string }>;
  };
  const { upload_url, file_path } = uploadData.items[0];

  // Step 2: Download source image and upload to Magic Hour's S3
  const imgResp = await fetch(imageUrl, { signal: AbortSignal.timeout(30000) });
  if (!imgResp.ok) throw new Error(`Failed to fetch source image: ${imgResp.status}`);
  const imgBuffer = await imgResp.arrayBuffer();

  const putResp = await fetch(upload_url, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: imgBuffer,
    signal: AbortSignal.timeout(30000),
  });
  if (!putResp.ok) throw new Error(`Magic Hour S3 upload failed: ${putResp.status}`);

  // Step 3: Submit image-to-video job using the uploaded file_path
  const submitResp = await fetch("https://api.magichour.ai/v1/image-to-video", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      name: `myanmar-ai-studio-${Date.now()}`,
      end_seconds: 5,
      model: "kling-3.0",
      resolution: "720p",
      assets: { image_file_path: file_path },
      style: { prompt },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!submitResp.ok) {
    const text = await submitResp.text();
    throw new Error(`Magic Hour submit error: ${submitResp.status} ${text}`);
  }

  const submitted = await submitResp.json() as { id: string; status: string };
  const jobId = submitted.id;
  if (!jobId) throw new Error("Magic Hour: no job ID returned");

  // Step 4: Poll for result — up to 5 minutes
  const deadline = Date.now() + 5 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 8000));

    const statusResp = await fetch(`https://api.magichour.ai/v1/image-to-video/${jobId}`, {
      headers: authHeaders,
      signal: AbortSignal.timeout(15000),
    });

    if (!statusResp.ok) continue;

    const status = await statusResp.json() as {
      id: string;
      status: string;
      downloads?: Array<{ url: string; expires_at: string }>;
      error?: { code: string; message: string };
    };

    if (status.status === "complete" && status.downloads?.[0]?.url) {
      return status.downloads[0].url;
    }

    if (status.status === "error") {
      throw new Error(`Magic Hour job failed: ${status.error?.message ?? "unknown error"}`);
    }
    // queued / in_progress — keep polling
  }

  throw new Error("Magic Hour video generation timed out");
}

// HuggingFace LTX-Video (text-to-video, free fallback)
async function generateVideoWithHuggingFace(prompt: string): Promise<string | null> {
  const token = process.env.HUGGING_FACE_TOKEN;
  if (!token) return null;

  const response = await fetch(
    "https://api-inference.huggingface.co/models/Lightricks/LTX-Video",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: { num_frames: 24, fps: 8 },
      }),
      signal: AbortSignal.timeout(120000),
    }
  );

  if (!response.ok) return null;

  const blob = await response.arrayBuffer();
  const base64 = Buffer.from(blob).toString("base64");
  return `data:video/mp4;base64,${base64}`;
}

router.post("/videos/generate", async (req, res): Promise<void> => {
  const parsed = GenerateVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { imageUrl, motionPrompt, provider = "kie" } = parsed.data;

  try {
    let videoUrl: string | null = null;

    if (provider === "kie") {
      videoUrl = await generateVideoWithKie(imageUrl, motionPrompt);
    } else if (provider === "magichour") {
      videoUrl = await generateVideoWithMagicHour(imageUrl, motionPrompt);
    } else if (provider === "huggingface") {
      videoUrl = await generateVideoWithHuggingFace(motionPrompt);
    } else if (provider === "fal") {
      // fal.ai kept for backwards compat but balance likely exhausted
      throw new Error("fal.ai provider not available");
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
        message: "Video generation timed out or failed. Try again.",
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
