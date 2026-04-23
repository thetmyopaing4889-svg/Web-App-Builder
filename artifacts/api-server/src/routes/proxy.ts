import { Router } from "express";

const router = Router();

// Server-side proxy to download external images/videos (bypasses browser CORS)
router.get("/proxy/download", async (req, res): Promise<void> => {
  const { url } = req.query;

  if (!url || typeof url !== "string") {
    res.status(400).json({ error: "Missing url parameter" });
    return;
  }

  try {
    const externalRes = await fetch(url);
    if (!externalRes.ok) {
      res.status(502).json({ error: `Upstream error: ${externalRes.status}` });
      return;
    }

    const contentType = externalRes.headers.get("content-type") ?? "application/octet-stream";
    const ext = contentType.includes("video") ? "mp4" : "jpg";
    const filename = `myanmar-ai-studio-${Date.now()}.${ext}`;

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Cache-Control", "no-store");

    const buffer = await externalRes.arrayBuffer();
    res.send(Buffer.from(buffer));
  } catch (err) {
    res.status(500).json({ error: "Failed to proxy download" });
  }
});

export default router;
