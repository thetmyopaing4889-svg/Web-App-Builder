import { logger } from "./logger";

export interface GeneratedImage {
  url: string;
  provider: string;
}

// Pollinations.ai — no API key needed
export async function generateWithPollinations(prompt: string, width = 1024, height = 1024): Promise<GeneratedImage> {
  const encodedPrompt = encodeURIComponent(prompt);
  const seed = Math.floor(Math.random() * 999999);
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;

  // Verify the URL is reachable with a HEAD request
  try {
    const resp = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(30000) });
    if (!resp.ok) throw new Error(`Pollinations returned ${resp.status}`);
  } catch (err) {
    logger.warn({ err }, "Pollinations HEAD check failed, returning URL anyway");
  }

  return { url, provider: "pollinations" };
}

// Hugging Face Inference API
export async function generateWithHuggingFace(prompt: string, width = 1024, height = 1024): Promise<GeneratedImage> {
  const token = process.env.HUGGING_FACE_TOKEN;
  if (!token) throw new Error("HUGGING_FACE_TOKEN not set");

  const model = "black-forest-labs/FLUX.1-schnell";
  const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: { width, height, num_inference_steps: 4 },
    }),
    signal: AbortSignal.timeout(120000),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HuggingFace error: ${response.status} ${text}`);
  }

  const blob = await response.arrayBuffer();
  const base64 = Buffer.from(blob).toString("base64");
  const dataUrl = `data:image/jpeg;base64,${base64}`;

  return { url: dataUrl, provider: "huggingface" };
}

// Google Gemini image generation
export async function generateWithGemini(prompt: string): Promise<GeneratedImage> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
      }),
      signal: AbortSignal.timeout(60000),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini error: ${response.status} ${text}`);
  }

  const data = await response.json() as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>;
      };
    }>;
  };
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((p) => p.inlineData);

  if (!imagePart?.inlineData?.data) {
    throw new Error("No image in Gemini response");
  }

  const dataUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
  return { url: dataUrl, provider: "gemini" };
}

// fal.ai — FLUX.1-schnell via REST
export async function generateWithFal(prompt: string, width = 1024, height = 1024): Promise<GeneratedImage> {
  const apiKey = process.env.FAL_API_KEY;
  if (!apiKey) throw new Error("FAL_API_KEY not set");

  const imageSize = width === 576 && height === 1024 ? "portrait_4_3"
    : width === 1024 && height === 576 ? "landscape_4_3"
    : "square_hd";

  const response = await fetch("https://fal.run/fal-ai/flux/schnell", {
    method: "POST",
    headers: {
      "Authorization": `Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: imageSize,
      num_inference_steps: 4,
      num_images: 1,
      enable_safety_checker: false,
    }),
    signal: AbortSignal.timeout(120000),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`fal.ai error: ${response.status} ${text}`);
  }

  const data = await response.json() as { images?: Array<{ url: string }> };
  const imageUrl = data?.images?.[0]?.url;
  if (!imageUrl) throw new Error("No image in fal.ai response");

  return { url: imageUrl, provider: "fal" };
}

export function getDimensions(aspectRatio: string, base = 1024): { width: number; height: number } {
  if (aspectRatio === "9:16") return { width: 576, height: 1024 };
  if (aspectRatio === "16:9") return { width: 1024, height: 576 };
  return { width: base, height: base };
}
