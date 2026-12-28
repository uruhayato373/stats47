export const MAX_BUFFERED_HTML_BYTES = 8 * 1024 * 1024;
const MAX_RENDER_ATTEMPTS = 2;
const HTML_TAIL_BYTES = 2048;
/**
 * 上流のデータを読めず代わりの表示を描いた HTML の目印 (要素の属性)。200 のまま共有キャッシュへ入ると、
 * データが直ったあとも最大 24 時間 (stale を含めるとさらに長く) 失敗の表示が配られる。
 */
const UNAVAILABLE_MARKER = "data-page-unavailable=";

async function readCompleteHtml(response: Response): Promise<Uint8Array<ArrayBuffer>> {
  if (!response.body) throw new Error("Missing HTML body");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BUFFERED_HTML_BYTES) throw new Error("HTML buffer limit exceeded");
      chunks.push(value);
    }
    const body = new Uint8Array(bytes);
    let offset = 0;
    for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
    const tail = new TextDecoder().decode(body.subarray(Math.max(0, bytes - HTML_TAIL_BYTES)));
    if (!/<\/html>/i.test(tail)) throw new Error("HTML stream ended before the document closed");
    return body;
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

/**
 * 失敗したページ (5xx と HTML の 404) を共有キャッシュへ入れない。middleware は描画の前にエッジ用の指示を付け、
 * OpenNext は 404/500 で Cache-Control しか直さないので、エッジ用の指示が失敗の応答に残る。
 * middleware が意図して付ける 410 と 3xx の指示は変えない。
 */
function withoutSharedCacheOnFailure(response: Response): Response {
  const isHtml = response.headers.get("Content-Type")?.toLowerCase().startsWith("text/html");
  const isFailure = response.status >= 500 || (response.status === 404 && isHtml);
  if (!isFailure || !response.headers.has("Cloudflare-CDN-Cache-Control")) return response;
  const headers = new Headers(response.headers);
  excludeFromSharedCache(headers);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function excludeFromSharedCache(headers: Headers): void {
  headers.set("Cache-Control", PRIVATE_PAGE_CACHE_CONTROL);
  headers.delete("Cloudflare-CDN-Cache-Control");
  headers.delete("Cache-Tag");
}

/** Validate GET HTML before returning cacheable headers; RSC/assets/HEAD retain streaming. */
export async function fetchCompletePageResponse(
  request: Request,
  fetchPage: () => Promise<Response>,
): Promise<Response> {
  for (let attempt = 1; attempt <= MAX_RENDER_ATTEMPTS; attempt++) {
    const response = await fetchPage();
    if (request.method !== "GET" || response.status !== 200
      || !response.headers.get("Content-Type")?.toLowerCase().startsWith("text/html")) return withoutSharedCacheOnFailure(response);
    try {
      const body = await readCompleteHtml(response);
      const headers = new Headers(response.headers);
      headers.set("X-HTML-Integrity", "complete");
      if (new TextDecoder().decode(body).includes(UNAVAILABLE_MARKER)) excludeFromSharedCache(headers);
      return new Response(body, { status: response.status, statusText: response.statusText, headers });
    } catch {
      // Do not expose upstream errors or payloads. This event can be joined to the request trace.
      logger.warn({ path: new URL(request.url).pathname, attempt }, "Incomplete HTML response");
    }
  }
  return new Response("ページを読み込めませんでした。もう一度お試しください。", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store", "Retry-After": "1" },
  });
}
import { PRIVATE_PAGE_CACHE_CONTROL } from "./cache-policy";
import { logger } from "./logger";
