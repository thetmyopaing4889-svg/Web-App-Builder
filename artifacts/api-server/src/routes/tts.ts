import { Router, type IRouter } from "express";
import { GenerateTtsBody, GenerateTtsResponse } from "@workspace/api-zod";
import { execFile } from "child_process";
import { promisify } from "util";
import { tmpdir } from "os";
import { join } from "path";
import { randomUUID } from "crypto";
import { readFile, unlink } from "fs/promises";

const execFileAsync = promisify(execFile);
const router: IRouter = Router();

router.post("/tts/generate", async (req, res): Promise<void> => {
  const parsed = GenerateTtsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { text, voice = "female", rate = "+0%", pitch = "+0Hz" } = parsed.data;

  // Microsoft Edge TTS voices for Myanmar
  const voiceName = voice === "male" ? "my-MM-ThihaNeural" : "my-MM-NilarNeural";

  const outFile = join(tmpdir(), `${randomUUID()}.mp3`);

  try {
    // Use edge-tts Python package (no API key needed)
    await execFileAsync("edge-tts", [
      "--voice", voiceName,
      "--rate", rate,
      "--pitch", pitch,
      "--text", text,
      "--write-media", outFile,
    ], { timeout: 30000 });

    const audioData = await readFile(outFile);
    const base64Audio = audioData.toString("base64");
    const audioUrl = `data:audio/mp3;base64,${base64Audio}`;

    await unlink(outFile).catch(() => {});

    res.json(GenerateTtsResponse.parse({ audioUrl }));
  } catch (err) {
    req.log.error({ err }, "TTS generation failed");
    // Try fallback: return a simple error message
    res.status(500).json({ error: "TTS generation failed. Make sure edge-tts is installed." });
  }
});

export default router;
