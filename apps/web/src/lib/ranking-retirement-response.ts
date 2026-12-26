import { NextRequest, NextResponse } from "next/server";

import { NO_STORE_CACHE_HEADERS } from "@/lib/cache-policy";

import { GONE_RANKING_KEYS } from "@/config/gone-ranking-keys";
import { RANKING_REDIRECT_NORMS, RANKING_SLUG_REDIRECTS } from "@/config/ranking-redirects";

/** Apply URL retirement before reading snapshots, which may outlive a deployment. */
export function getRankingRetirementResponse(
  req: NextRequest,
  rankingKey: string,
): NextResponse | null {
  const destination = RANKING_SLUG_REDIRECTS[rankingKey];
  if (destination) {
    const url = new URL(req.url);
    url.pathname = url.pathname.replace(`/${rankingKey}`, `/${destination}`);
    // 見方違いの指標を親へ統合した行は、ダウンロードも同じ見方で返す。basis を落とすと親の総数のファイルになる
    const norm = RANKING_REDIRECT_NORMS[rankingKey];
    if (norm && url.pathname.endsWith("/download") && (url.searchParams.get("basis") ?? "original") === "original") {
      url.searchParams.set("basis", norm);
    }
    return NextResponse.redirect(url, 301);
  }
  if (!GONE_RANKING_KEYS.has(rankingKey)) return null;
  return NextResponse.json(
    { error: "This ranking is no longer available." },
    { status: 410, headers: { ...NO_STORE_CACHE_HEADERS, "X-Robots-Tag": "noindex" } },
  );
}
