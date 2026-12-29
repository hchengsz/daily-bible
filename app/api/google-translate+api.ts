import { withResponseCache } from "../../src/server/response-cache";
import { ProxyAgent } from "undici";

type Chunk = { id: string; text: string };

export const POST = withResponseCache("google-translate", handlePost);

async function handlePost(request: Request) {
  let chunks: Chunk[];
  let source = "en";
  let target = process.env.GOOGLE_TRANSLATE_TARGET_LANGUAGE || "zh-CN";
  try {
    const body = await request.json();
    if (!Array.isArray(body?.chunks) || body.chunks.some((c: Chunk) =>
      !c || typeof c.id !== "string" || !c.id.trim() || typeof c.text !== "string" || !c.text.trim()
    )) throw new Error();
    if (body.source !== undefined || body.target !== undefined) {
      if (body.source !== "zh-CN" || body.target !== "en") throw new Error();
      source = body.source; target = body.target;
    }
    chunks = body.chunks;
    if (new Set(chunks.map(c => c.id)).size !== chunks.length) throw new Error();
  } catch {
    return Response.json({ error: "Invalid translation request." }, { status: 400 });
  }
  if (chunks.length > 120 || chunks.reduce((sum, c) => sum + c.text.length, 0) > 50000) {
    return Response.json({ error: "Translation request is too large." }, { status: 413 });
  }
  if (!chunks.length) return Response.json({ translations: [] });
  const key = process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
  if (!key) return Response.json({ error: "Google Translate API is not configured on the server." }, { status: 503 });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  let dispatcher: ProxyAgent | undefined;
  try {
    const proxy = process.env.DEV_PROXY_URL?.trim();
    if (proxy) {
      const entries = proxy.split(";");
      const address = (entries.find(p => p.startsWith("https=")) || entries.find(p => p.startsWith("http=")) || entries[0]).replace(/^(https?|socks)=/, "");
      dispatcher = new ProxyAgent(address.includes("://") ? address : `http://${address}`);
    }
    const endpoint = process.env.GOOGLE_TRANSLATE_BASE_URL || "https://translation.googleapis.com/language/translate/v2";
    const url = new URL(endpoint);
    url.searchParams.set("key", key);
    const translated: string[] = [];
    // Small sequential batches avoid short bursts that commonly trigger per-user
    // rate limits while retaining multiple paragraphs in each provider request.
    for (let offset = 0; offset < chunks.length; offset += 5) {
      const batch = chunks.slice(offset, offset + 5);
      const init: RequestInit & { dispatcher?: ProxyAgent } = {
        method: "POST", dispatcher, signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: batch.map(c => c.text), source, target, format: "text" }),
      };
      const response = await fetch(url, init);
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const message = payload?.error?.message;
        const isRateLimit = response.status === 429 || /user rate limit|rate limit exceeded/i.test(String(message ?? ""));
        return Response.json({ error: isRateLimit
          ? "Google Translate quota is temporarily rate limited. Wait a minute and retry; if it continues, check the Cloud Translation quota for this project."
          : typeof message === "string" ? `Google Translate failed: ${message}` : `Google Translate request failed (${response.status}).` }, { status: isRateLimit ? 429 : response.status });
      }
      const items = payload?.data?.translations;
      if (!Array.isArray(items) || items.length !== batch.length || items.some((item: { translatedText?: unknown }) => typeof item?.translatedText !== "string")) {
        return Response.json({ error: "Google Translate returned an incomplete response. Please retry." }, { status: 502 });
      }
      translated.push(...items.map((item: { translatedText: string }) => item.translatedText));
    }
    return Response.json({ translations: chunks.map((chunk, index) => ({ id: chunk.id, text: translated[index] })) });
  } catch {
    return Response.json({ error: controller.signal.aborted ? "Google Translate timed out. Please retry." : "Could not connect to Google Translate. Check your connection or DEV_PROXY_URL." }, { status: 502 });
  } finally {
    clearTimeout(timeout);
    if (dispatcher) void dispatcher.close().catch(() => {});
  }
}
