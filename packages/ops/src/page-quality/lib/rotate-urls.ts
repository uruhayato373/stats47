import type { EnumeratedUrl } from "./enumerate-urls";

/**
 * 同じ部品・同じデータの形で数万ページある URL を、週ごとに 1/N ずつ巡回する。
 *
 * 県内の市区町村ランキング (`/municipalities/ranking/<key>/<県>`) は 2026-12 の公開で 32,787 URL になり、
 * 週次の全件監査が 120 分の上限で打ち切られて結果が 1 件も残らなかった (run 50380268595・対象 39,431 URL)。
 * ほかの URL は毎週すべて調べる。巡回する URL も N 週で必ず 1 回ずつ調べる (外す URL は作らない)。
 */
const ROTATED = /^\/municipalities\/ranking\/[^/]+\/[^/]+\/?$/;

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** パスから決まる 0..parts-1 の組。URL が増減しても、ほかの URL の組は変わらない */
function partOf(path: string, parts: number): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < path.length; i++) h = Math.imul(h ^ path.charCodeAt(i), 0x01000193) >>> 0;
  return h % parts;
}

export function rotateUrls(
  urls: readonly EnumeratedUrl[],
  parts: number,
  now: Date
): { urls: EnumeratedUrl[]; part: number; rotated: number; deferred: number } {
  if (!Number.isInteger(parts) || parts < 1) throw new Error(`巡回の分割数は 1 以上の整数で指定する: ${parts}`);
  const part = Math.floor(now.getTime() / WEEK_MS) % parts;
  let rotated = 0;
  const selected = urls.filter((u) => {
    if (!ROTATED.test(u.path)) return true;
    rotated += 1;
    return partOf(u.path, parts) === part;
  });
  return { urls: selected, part, rotated, deferred: urls.length - selected.length };
}
