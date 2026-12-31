/**
 * GSC の「ページ」是正対象に含めない配信資産。
 * これらは HTTP 200 が正しく、Web ページとして index されないことも正しい。
 */
export function isIntentionallyNonIndexableResource(rawUrl) {
  let pathname;
  try {
    pathname = new URL(rawUrl).pathname;
  } catch {
    return false;
  }

  if (pathname === "/sitemap.xml" || /^\/sitemap\/\d+\.xml$/.test(pathname)) {
    return true;
  }
  if (pathname === "/robots.txt" || pathname === "/favicon.ico") return true;
  if (pathname.startsWith("/_next/static/")) return true;
  if (/\/(?:opengraph-image|twitter-image)$/.test(pathname)) return true;
  // ランキングのダウンロード (CSV・JSON・KML・GeoJSON)。robots.txt で取得を許し、X-Robots-Tag: noindex を返す
  // (2026-10-16)。拡張子が無いので下の判定に掛からず、是正キューに「sitemap に無い未登録」として 917 件溜まった。
  if (/^\/api\/ranking\/[^/]+\/download$/.test(pathname)) return true;
  // 地図の描画データ (TopoJSON)。robots.txt で取得を許し、X-Robots-Tag: noindex を返す。sitemap には載せない
  if (/^\/api\/geo\/history\/.+\.topojson$/.test(pathname) || /^\/api\/mf-topo\/[^/]+$/.test(pathname)) return true;
  if (pathname === "/manifest.webmanifest") return true;
  return /\.(?:avif|gif|ico|jpe?g|json|m3u8|m4a|mp3|mp4|png|svg|webm|webp|woff2?)$/i.test(
    pathname,
  );
}

export function readHtmlIndexSignals(html, xRobotsTag = "") {
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const blocks = value => /(?:^|[,\s])(?:noindex|none)(?:$|[,\s])/i.test(value);
  const metaNoindex = metaTags.some(tag =>
    /\bname\s*=\s*["'](?:robots|googlebot)["']/i.test(tag) &&
    blocks(tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)?.[1] ?? "")
  );
  const headerNoindex = xRobotsTag.split(",").some(rule =>
    blocks(rule.trim().replace(/^googlebot:\s*/i, "")) && !/^(?!googlebot:)[\w-]+:/i.test(rule.trim())
  );
  const title = html.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1] ?? "";
  return {
    robotsNoindex: metaNoindex || headerNoindex,
    softNotFound: /見つかりません|not\s+found/i.test(title),
  };
}

/** `<link rel="canonical">` の href。属性の順序は問わない。無ければ null。 */
export function readCanonicalUrl(html) {
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (!/\brel=["']canonical["']/i.test(tag)) continue;
    return tag.match(/\bhref=["']([^"']+)["']/i)?.[1] ?? null;
  }
  return null;
}
