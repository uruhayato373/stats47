/**
 * テーマ YoY データプロキシ。
 * R2 (storage.stats47.jp) は CORS ヘッダを返さないため、サーバー側で取得して同一オリジンで返す。
 *
 *   /api/themes/population-dynamics/yoy-total-population.json
 *     → app/themes/population-dynamics/yoy-total-population.json
 */
import { NO_STORE_CACHE_HEADERS } from "@/lib/cache-policy";
import { proxyR2Json } from "@/lib/fetch-r2-json-proxy";

import { R2_PUBLIC_BASE_URL } from "@/config/site";

const R2_BASE = `${R2_PUBLIC_BASE_URL}/app/themes`;

export const revalidate = 86400;

const VALID_FILE = /^yoy-[\w-]+\.json$/;
const VALID_THEME = /^[\w-]+$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ theme: string; file: string }> },
) {
  const { theme, file } = await params;

  if (!VALID_THEME.test(theme) || !VALID_FILE.test(file)) {
    return new Response("invalid path", { status: 400, headers: NO_STORE_CACHE_HEADERS });
  }

  return proxyR2Json(`${R2_BASE}/${theme}/${file}`, "not found");
}
