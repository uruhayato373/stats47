import { LONG_LIVED_DATA_CACHE_HEADERS, NO_STORE_CACHE_HEADERS } from "@/lib/cache-policy";

/** 控えの保持 (秒)。force-cache だけの指定は Next のデータキャッシュで無期限になり、R2 を更新しても古い値を返し続ける */
const UPSTREAM_REVALIDATE_SECONDS = 86400;

/**
 * 公開 R2 の JSON を同一オリジンで返す (R2 は CORS ヘッダを返さない)。
 * ファイルが無ければ 404、上流の失敗は 502。どちらも保存しない。
 */
export async function proxyR2Json(url: string, notFoundMessage: string): Promise<Response> {
  const res = await fetch(url, { next: { revalidate: UPSTREAM_REVALIDATE_SECONDS } }).catch(() => null);
  if (!res?.ok) {
    return res?.status === 404
      ? new Response(notFoundMessage, { status: 404, headers: NO_STORE_CACHE_HEADERS })
      : new Response("upstream read failed", { status: 502, headers: NO_STORE_CACHE_HEADERS });
  }
  return new Response(res.body, {
    headers: { "content-type": "application/json; charset=utf-8", ...LONG_LIVED_DATA_CACHE_HEADERS },
  });
}
