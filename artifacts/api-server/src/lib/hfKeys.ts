/**
 * HuggingFace Token Rotation
 * Reads HUGGING_FACE_TOKEN, HUGGING_FACE_TOKEN_2, HUGGING_FACE_TOKEN_3 ... from env
 * and tries them in order. On rate-limit (429) or error, moves to the next token.
 */

export function getHFTokens(): string[] {
  const tokens: string[] = [];
  const base = process.env.HUGGING_FACE_TOKEN;
  if (base) tokens.push(base);

  let i = 2;
  while (true) {
    const t = process.env[`HUGGING_FACE_TOKEN_${i}`];
    if (!t) break;
    tokens.push(t);
    i++;
  }
  return tokens;
}

/**
 * Call a HuggingFace model endpoint with automatic token rotation.
 * @param url         Full HF inference API URL
 * @param headers     Additional headers (without Authorization)
 * @param body        Raw body (ArrayBuffer or string/JSON)
 * @param contentType Content-Type header value
 * @param timeoutMs   Request timeout in ms
 */
export async function fetchHFWithRotation(
  url: string,
  body: BodyInit,
  contentType: string,
  timeoutMs = 120000
): Promise<ArrayBuffer> {
  const tokens = getHFTokens();
  if (tokens.length === 0) throw new Error("No HUGGING_FACE_TOKEN configured");

  let lastStatus = 500;
  let lastText = "";

  for (const token of tokens) {
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": contentType,
      },
      body,
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (resp.ok) {
      return resp.arrayBuffer();
    }

    lastStatus = resp.status;
    lastText = await resp.text();
    // 429 = rate limited, 503 = model loading — try next token
    continue;
  }

  throw new Error(`All HuggingFace tokens failed. Last: ${lastStatus} — ${lastText.slice(0, 200)}`);
}

/**
 * JSON variant — sends JSON body and rotates tokens.
 */
export async function fetchHFJsonWithRotation(
  url: string,
  jsonBody: unknown,
  timeoutMs = 120000
): Promise<ArrayBuffer> {
  return fetchHFWithRotation(url, JSON.stringify(jsonBody), "application/json", timeoutMs);
}
