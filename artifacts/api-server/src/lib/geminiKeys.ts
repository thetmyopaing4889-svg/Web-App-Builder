/**
 * Gemini API Key Rotation
 * Reads GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3 ... from env
 * and returns them in order. Skips keys that hit quota errors (429).
 */

export function getGeminiKeys(): string[] {
  const keys: string[] = [];
  const base = process.env.GEMINI_API_KEY;
  if (base) keys.push(base);

  let i = 2;
  while (true) {
    const k = process.env[`GEMINI_API_KEY_${i}`];
    if (!k) break;
    keys.push(k);
    i++;
  }
  return keys;
}

export async function fetchGeminiWithRotation(
  buildUrl: (key: string) => string,
  body: unknown,
  timeoutMs = 60000
): Promise<{ ok: boolean; status: number; data: unknown; usedKey: string }> {
  const keys = getGeminiKeys();
  if (keys.length === 0) throw new Error("No GEMINI_API_KEY configured");

  let lastStatus = 500;
  let lastText = "";

  for (const key of keys) {
    const url = buildUrl(key);
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (resp.ok) {
      const data = await resp.json();
      return { ok: true, status: resp.status, data, usedKey: key };
    }

    lastStatus = resp.status;
    lastText = await resp.text();

    // 429 = quota exhausted → try next key
    // Other errors → also try next key
    continue;
  }

  throw new Error(`All Gemini keys failed. Last status: ${lastStatus} — ${lastText.slice(0, 200)}`);
}
