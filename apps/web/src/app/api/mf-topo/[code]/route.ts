/**
 * 移動フロー用 topojson プロキシ。
 * R2 (storage.stats47.jp) は CORS ヘッダを返さないため、ブラウザから直接
 * fetch できない。サーバー側で取得して同一オリジンで返す。
 *
 *   /api/mf-topo/prefecture → 県境 topojson
 *   /api/mf-topo/28         → 兵庫県の市区町村境界 topojson
 *
 * 市区町村の境界は WardMode の merged (政令指定都市は市全体・東京の特別区は区ごと)。
 * 値 (app/migration-flow/municipalities/<県>.json) は市全体と行政区、特別区部と 23 区の両方を持つので、
 * 形と同じ単位の行が結び付く。自前の統合版 `_city_dc` は 23 区を特別区部 1 つにまとめていた
 * (MUNI-WARD-MODE-READERS-01)。
 */
import { fetchMunicipalityTopologyForWardMode } from "@stats47/gis/server";

import { LONG_LIVED_DATA_CACHE_HEADERS, NO_STORE_CACHE_HEADERS } from "@/lib/cache-policy";
import { proxyR2Json } from "@/lib/fetch-r2-json-proxy";

import { R2_PUBLIC_BASE_URL } from "@/config/site";

const R2_BASE = `${R2_PUBLIC_BASE_URL}/gis/mlit/20240101`;

export const revalidate = 86400;

/** 地図の描画データは robots.txt で取得を許可したまま、検索結果には出さない (/api/geo/history/ と同じ。sitemap にも載せない)。 */
const TOPOLOGY_HEADERS = { ...LONG_LIVED_DATA_CACHE_HEADERS, "X-Robots-Tag": "noindex" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  if (/^\d{2}$/.test(code)) {
    const topology = await fetchMunicipalityTopologyForWardMode(code, "merged").catch(() => undefined);
    if (topology === undefined) {
      return new Response("upstream read failed", { status: 502, headers: NO_STORE_CACHE_HEADERS });
    }
    if (!topology) {
      return new Response("topojson not found", { status: 404, headers: NO_STORE_CACHE_HEADERS });
    }
    return Response.json(topology, { headers: TOPOLOGY_HEADERS });
  }

  if (code !== "prefecture") {
    return new Response("invalid code", { status: 400, headers: NO_STORE_CACHE_HEADERS });
  }

  const upstream = await proxyR2Json(`${R2_BASE}/prefecture.topojson`, "topojson not found");
  return upstream.ok ? new Response(upstream.body, { headers: { ...Object.fromEntries(upstream.headers), ...TOPOLOGY_HEADERS } }) : upstream;
}
