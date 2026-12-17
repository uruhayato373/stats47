/**
 * 廃止して 410 を返すページのうち、公開中の記事の本文がまだ指しているもの。
 *
 * /correlation (相関の探索 UI) は各ランキングの「相関が高い指標」へ移した。middleware が 410 を返し、
 * 記事の本文 (md-content) は同じ判定でリンクにしない。2026-12-16 に公開中の 13 記事が行き止まりのカードを出していた。
 * 新しい記事は internal-link-lint がリンク切れとして止める。
 */
export function isRetiredPath(href: string): boolean {
  const pathname = href.replace(/^https?:\/\/(?:www\.)?stats47\.jp/i, "").split(/[?#]/)[0];
  return pathname === "/correlation" || pathname.startsWith("/correlation/");
}
