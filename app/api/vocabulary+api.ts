import { withResponseCache } from "../../src/server/response-cache";

type Chunk = { id: string; text: string };

export const POST = withResponseCache("google-vocabulary", async (request: Request) => {
  let chunks: Chunk[];
  try {
    const body = await request.json();
    if (!Array.isArray(body?.chunks) || body.chunks.some((c: Chunk) => !c || typeof c.id !== "string" || typeof c.text !== "string")) throw new Error();
    chunks = body.chunks;
    if (new Set(chunks.map(c => c.id)).size !== chunks.length) throw new Error();
  } catch {
    return Response.json({ error: "Invalid vocabulary request." }, { status: 400 });
  }
  const terms = chunks.flatMap(chunk => {
    const words = chunk.text.match(/\b[A-Za-z][A-Za-z'-]{5,}\b/g) ?? [];
    return [...new Set(words)].slice(0, 8).map((term, index) => ({ id: `${chunk.id}.${index}`, term }));
  });
  if (!terms.length) return Response.json({ results: chunks.map(chunk => ({ id: chunk.id, terms: [] })) });
  const key = process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
  if (!key) return Response.json({ error: "Google Translate API is not configured on the server." }, { status: 503 });
  try {
    const url = new URL(process.env.GOOGLE_TRANSLATE_BASE_URL || "https://translation.googleapis.com/language/translate/v2");
    url.searchParams.set("key", key);
    const response = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: terms.map(item => item.term), source: "en", target: process.env.GOOGLE_TRANSLATE_TARGET_LANGUAGE || "zh-CN", format: "text" }),
      signal: AbortSignal.timeout(90000),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const message = payload?.error?.message;
      const rateLimited = response.status === 429 || /user rate limit|rate limit exceeded/i.test(String(message ?? ""));
      return Response.json({ error: rateLimited
        ? "Google Translate quota is temporarily rate limited. Wait a minute and retry; if it continues, check the Cloud Translation quota for this project."
        : `Google Translate request failed (${response.status}).` }, { status: rateLimited ? 429 : response.status });
    }
    const translated = payload?.data?.translations;
    if (!Array.isArray(translated) || translated.length !== terms.length) return Response.json({ error: "Google Translate returned an incomplete response." }, { status: 502 });
    const byChunk = new Map(chunks.map(chunk => [chunk.id, [] as { term: string; definition: string }[]]));
    terms.forEach((item, index) => byChunk.get(item.id.slice(0, item.id.lastIndexOf(".")))?.push({ term: item.term, definition: translated[index].translatedText }));
    return Response.json({ results: chunks.map(chunk => ({ id: chunk.id, terms: byChunk.get(chunk.id) ?? [] })) });
  } catch {
    return Response.json({ error: "Could not connect to Google Translate." }, { status: 502 });
  }
});
