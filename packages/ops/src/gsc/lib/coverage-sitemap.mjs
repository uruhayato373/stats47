import { SITE_ORIGIN } from "../../../../types/mirror/site-config.cjs";
import { extractLocs } from "../../search-growth/lib/live-sitemap.mjs";
import { sitemapKey } from "./coverage-queue-state.mjs";

export const GOOGLEBOT_UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

// 本番 sitemap の掲載 URL。子 sitemap を 1 つでも取れなければ null を返す
// (一部だけの集合で「未掲載」と判定すると、生きている URL を放置側へ倒してしまう)。
export async function fetchSitemapKeys({ dispatcher, fetchImpl = fetch } = {}) {
  const get = async (url) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetchImpl(url, {
        redirect: "error",
        headers: { "User-Agent": GOOGLEBOT_UA },
        signal: ctrl.signal,
        ...(dispatcher ? { dispatcher } : {}),
      });
      return res.ok ? await res.text() : null;
    } catch {
      return null;
    } finally {
      clearTimeout(t);
    }
  };
  const root = await get(`${SITE_ORIGIN}/sitemap.xml`);
  if (!root || !/<\/(urlset|sitemapindex)>/i.test(root)) return null;
  const pages = /<sitemapindex/i.test(root) ? [] : [root];
  if (!pages.length) {
    for (const child of extractLocs(root)) {
      if (!child.startsWith(SITE_ORIGIN + "/")) return null;
      const xml = await get(child);
      if (!xml || !/<\/urlset>/i.test(xml)) return null;
      pages.push(xml);
    }
  }
  const keys = new Set();
  for (const xml of pages) for (const loc of extractLocs(xml)) keys.add(sitemapKey(loc));
  return keys.size ? keys : null;
}
