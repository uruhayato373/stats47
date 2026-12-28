import assert from "node:assert/strict";
import { test } from "node:test";

import { comparePopulation, countNextComparisons, countPeerInbound, followRedirects, groupByWave, judgeUrl, keepsRegion, linkProblem, measureReach, regionOf, summarizeUrls } from "../public-url-audit-core.mjs";
import { inspectPageHtml } from "../public-url-live.mjs";

const page = (over = {}) => ({ url: "/a", type: "ranking", intent: "index", route: { kind: "page" }, inSitemap: true, inLiveSitemap: true, inbound: 3, data: "ok", depth: 2, ...over });
const judged = (over) => {
  const row = page(over);
  return { ...row, ...judgeUrl(row) };
};

test("合計は母数と一致し、同じ URL の二重計上と判定漏れは落とす", () => {
  const rows = [judged({ url: "/a" }), judged({ url: "/b", inbound: 0 }), judged({ url: "/c", data: "unread" })];
  const { totals, byType } = summarizeUrls(rows);
  assert.deepEqual(totals, { total: 3, ok: 1, fix: 1, unverified: 1 });
  assert.equal(byType.ranking.total, 3);
  assert.throws(() => summarizeUrls([rows[0], rows[0]]), /2 回/);
  assert.throws(() => summarizeUrls([page()]), /判定の無い/);
});

test("理由が複数あっても 1 URL は 1 回だけ数え、是正を未検証より優先する", () => {
  const row = judged({ data: "unread", inbound: 0 });
  assert.equal(row.verdict, "fix");
  assert.deepEqual(row.reasons, ["orphan", "body-unread"]);
  assert.equal(summarizeUrls([row]).totals.total, 1);
});

test("意図して終えた URL は正常で、復活していたら是正にする", () => {
  assert.equal(judged({ intent: "gone", route: { kind: "gone" }, inSitemap: false, inbound: null }).verdict, "ok");
  assert.equal(judged({ intent: "gone", route: { kind: "page" }, inSitemap: false }).reason, "gone-not-410");
});

test("サイトマップ: 載せ忘れは是正、見送りと決めた種別は正常。見送りでも孤立は見つける", () => {
  assert.equal(judged({ inSitemap: false }).reason, "sitemap-gap");
  assert.equal(judged({ inSitemap: false, sitemapHeld: true }).verdict, "ok");
  assert.equal(judged({ inSitemap: false, sitemapHeld: true, inbound: 0 }).reason, "orphan");
});

test("取れなかったものを 0 や正常にしない", () => {
  assert.equal(judged({ inLiveSitemap: null }).verdict, "unverified");
  assert.equal(judged({ data: "unread" }).verdict, "unverified");
  assert.equal(judged({ data: "missing" }).verdict, "fix");
  assert.equal(comparePopulation({ blog: 10 }, {})[0].diff, null);
});

test("孤立: どこからもリンクが無いページを見つけ、自分へのリンクは入口に数えない", () => {
  const links = { "/": ["/a"], "/a": ["/b", "/gone"], "/b": ["/"], "/alone": ["/alone"] };
  const unknown = [];
  const { depth, inbound } = measureReach(Object.keys(links), (u) => links[u], { onUnknown: (from, to) => unknown.push([from, to]) });
  assert.equal(depth.get("/b"), 2);
  assert.equal(depth.has("/alone"), false);
  assert.equal(inbound.get("/alone").count, 0);
  assert.deepEqual(unknown, [["/a", "/gone"]]);
});

test("別の地域への転送・地域が消える転送を誤りにする", () => {
  assert.equal(regionOf("/municipalities/ranking/x?pref=23"), "23000");
  assert.equal(keepsRegion("/municipalities/ranking/x?pref=23000", "/municipalities/ranking/x/23000"), true);
  assert.equal(keepsRegion("/municipalities/ranking/x?pref=23000", "/municipalities/ranking/x/13000"), false);
  assert.equal(keepsRegion("/municipalities/ranking/x?pref=23000", "/municipalities/ranking/x"), false);
  const redirect = { kind: "redirect", hops: 1, finalKind: "page" };
  assert.equal(judged({ intent: "redirect", route: { ...redirect, sameRegion: false } }).reason, "wrong-region");
  assert.equal(judged({ intent: "absent", route: { ...redirect } }).reason, "wrong-region");
  assert.equal(judged({ intent: "absent", route: { kind: "gone" } }).verdict, "ok");
});

test("転送の連鎖・循環・転送先の消滅を分ける", () => {
  const map = { "/1": "/2", "/2": "/3", "/x": "/y", "/y": "/x", "/d": "/dead" };
  const resolve = (u) => (map[u] ? { kind: "redirect", location: map[u] } : { kind: u === "/dead" ? "gone" : "page" });
  assert.equal(followRedirects("/1", resolve).hops, 2);
  assert.equal(followRedirects("/x", resolve).finalKind, "loop");
  assert.equal(judged({ intent: "redirect", route: followRedirects("/1", resolve) }).reason, "redirect-chain");
  assert.equal(judged({ intent: "redirect", route: followRedirects("/x", resolve) }).reason, "redirect-to-dead");
  assert.equal(judged({ intent: "redirect", route: followRedirects("/d", resolve) }).reason, "redirect-to-dead");
});

test("公開の束は合計を保ち、束の分からない URL を黙って捨てない", () => {
  const rows = [
    { url: "/p/1", inLiveSitemap: true, search: { impressions: 5, clicks: 1 } },
    { url: "/p/2", inLiveSitemap: null, search: null },
  ];
  const [g] = groupByWave(rows, () => "wave-1");
  assert.deepEqual([g.pages, g.inLiveSitemap, g.liveUnread, g.shown, g.clicks], [2, 1, 1, 1, 1]);
  assert.throws(() => groupByWave(rows, () => null), /束が分からない/);
});

test("代表ページ: 実行前の HTML のリンクだけを数え、正規 URL の食い違いを見つける", () => {
  const html = `<title>x</title><link rel="canonical" href="https://e.jp/a?x=1&amp;y=2"/><meta name="robots" content="noindex, follow"/>
    <a class="k" href="/b?norm=1#h">b</a><a href="https://e.jp/c">c</a><script>"<a href=\\"/hidden\\">"</script>
    <script type="application/ld+json">{"@type":"Dataset","name":"n","description":"d","url":"https://e.jp/other"}</script>`;
  const result = inspectPageHtml(html, "https://e.jp");
  assert.deepEqual(result.links, ["/b?norm=1", "/c"]);
  assert.equal(result.canonical, "https://e.jp/a?x=1&y=2");
  assert.equal(result.noindex, true);
  assert.match(result.structuredDataProblems[0], /正規 URL と違う/);
});

const typeByPrefix = (url) =>
  /^\/municipalities\/ranking\/[^/]+\/\d/.test(url) ? "municipality-pref-ranking"
  : /^\/municipalities\/ranking\//.test(url) ? "municipality-ranking"
  : /^\/areas\/\d+\/cities\/\d+$/.test(url) ? "city"
  : /^\/areas\/\d+\/[a-z-]+$/.test(url) ? "area-theme"
  : /^\/ranking\//.test(url) ? "ranking"
  : /^\/blog\//.test(url) ? "blog"
  : "page";

test("次の比較は、同じ地域か同じ指標を保つ行き先だけを数え、比較のページでない種別は 0 と分ける", () => {
  const from = "/municipalities/ranking/households/23000";
  const targets = [from, "/municipalities/ranking/households/13000", "/municipalities/ranking/total-population/23000", "/municipalities/ranking/total-population/13000", "/municipalities/ranking/households", "/blog/a"];
  assert.equal(countNextComparisons(from, targets, typeByPrefix), 2);
  assert.equal(countNextComparisons("/areas/23000/economy", ["/areas/13000/tourism", "/ranking/x"], typeByPrefix), 0);
  assert.equal(countNextComparisons("/areas/23000/economy", ["/areas/13000/economy", "/areas/23000/tourism"], typeByPrefix), 2);
  assert.equal(countNextComparisons("/about", ["/ranking/x"], typeByPrefix), null);
});

test("ランキング同士のリンクが無いページは、ほかの入口があっても比較の連なりから外れたと分かる", () => {
  const next = new Map([["/category", new Set(["/ranking/a", "/ranking/b"])], ["/ranking/a", new Set(["/ranking/b"])], ["/ranking/b", new Set()]]);
  const counts = countPeerInbound(next, (u) => (u.startsWith("/ranking/") ? "ranking" : "category"), "ranking");
  assert.equal(counts.get("/ranking/b"), 1);
  assert.equal(counts.get("/ranking/a"), undefined);
  assert.equal(judged({ peerInbound: 0 }).reason, "no-peer-inbound");
});

test("次の比較が無い・同じ行き先を重ねる・分野の一覧に無いページは是正にし、件数を種別ごとに母数と合わせる", () => {
  const rows = [judged({ url: "/a", next: 2 }), judged({ url: "/b", next: 0 }), judged({ url: "/c", next: null }), judged({ url: "/d", next: 1, repeated: 1 }), judged({ url: "/e", listed: false })];
  assert.deepEqual(rows.map((r) => r.reason), [null, "no-next-comparison", null, "repeated-next-link", "not-in-category-list"]);
  const t = summarizeUrls(rows).byType.ranking;
  assert.deepEqual(t.next, { has: 2, none: 1, notCompared: 2 });
  assert.equal(t.next.has + t.next.none + t.next.notCompared, t.total);
  assert.equal(t.repeated, 1);
});

test("リンク先: 公開の一覧に無い指標や記事は、middleware が通しても未公開として扱う", () => {
  const published = new Set(["/ranking/a", "/search"]);
  const pageRoute = { kind: "page" };
  assert.equal(linkProblem("/ranking/a?norm=per-capita", { published, route: pageRoute, type: "ranking" }), null);
  assert.equal(linkProblem("/ranking/not-yet", { published, route: pageRoute, type: "ranking" }), "未公開");
  assert.equal(linkProblem("/blog/draft", { published, route: pageRoute, type: "blog" }), "未公開");
  assert.equal(linkProblem("/api/x", { published, route: pageRoute, type: "api" }), null);
  assert.equal(linkProblem("/nowhere", { published, route: pageRoute, type: "unknown" }), "ルートに無い");
  assert.equal(linkProblem("/ranking/old", { published, route: { kind: "gone" }, type: "ranking" }), "410");
  assert.equal(linkProblem("/ranking/old", { published, route: { kind: "redirect", finalKind: "page" }, type: "ranking" }), "転送");
});
