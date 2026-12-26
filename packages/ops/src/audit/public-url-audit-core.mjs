/**
 * 公開 URL の全件突合の計算部分 (純粋関数。通信もファイルも読まない)。
 * 収集は .claude/scripts/audit/audit-public-urls.ts が、公開アプリの sitemap・middleware・UrlPolicy を import して行う。
 *
 * 掲載の意図 (intent)・実配信 (delivery)・Google の登録 (registration) は別の軸なので、1 つの合否に混ぜない。
 * 判定 (verdict) は掲載の意図と配信だけで決め、登録の状態は参考の列として残す。
 */

import { isPrefectureAreaCode, prefectureAreaCodeOf } from "../../../area/mirror/prefectures.cjs";

export const VERDICTS = Object.freeze(["ok", "fix", "unverified"]);

/** 是正と未検証の理由。表示名と、直す担当を 1 か所に持つ。 */
export const REASONS = Object.freeze({
  "indexed-page-blocked": { verdict: "fix", owner: "B", label: "掲載するページが転送または 410 になる" },
  "sitemap-noindex": { verdict: "fix", owner: "B", label: "noindex のページがサイトマップに載っている" },
  "sitemap-gap": { verdict: "fix", owner: "B", label: "検索に出す設定なのにサイトマップに無い" },
  "data-missing": { verdict: "fix", owner: "B", label: "ページが読む配信データが無い、または値が下限に満たない" },
  orphan: { verdict: "fix", owner: "B", label: "HTML のリンクがどのページからも無い" },
  "not-in-category-list": { verdict: "fix", owner: "親", label: "分野の一覧 (app/category/<key>/items.json) に無い。一覧の再生成 (sync-snapshots) が要る" },
  "no-peer-inbound": { verdict: "fix", owner: "B", label: "ほかのランキングページからのリンクが無く、比較の連なりから外れる" },
  "no-next-comparison": { verdict: "fix", owner: "B", label: "同じ地域か同じ指標を保って次に比べるリンクが無い" },
  "repeated-next-link": { verdict: "fix", owner: "B", label: "本文のリンクと同じ行き先を、次に読む一覧がもう一度出す" },
  "redirect-chain": { verdict: "fix", owner: "B", label: "旧 URL の転送が 2 回以上続く" },
  "redirect-to-dead": { verdict: "fix", owner: "B", label: "旧 URL の転送先が公開ページでない" },
  "gone-not-410": { verdict: "fix", owner: "B", label: "廃止した URL が 410 も転送も返さない" },
  "wrong-region": { verdict: "fix", owner: "B", label: "公開していない地域の URL が 410 にならない、または別の地域へ転送される" },
  "body-unread": { verdict: "unverified", owner: "C", label: "配信中の本文またはデータを取得できなかった" },
  "not-in-live-sitemap": { verdict: "unverified", owner: "親", label: "手元の設定にはあるが、配信中のサイトマップに無い (次のリリース待ち)" },
  "live-sitemap-unread": { verdict: "unverified", owner: "C", label: "配信中のサイトマップを取得できず、実配信を確かめていない" },
});

/**
 * 1 URL の判定。最初に当たった理由を主な理由にし、ほかの理由も残す (合計は主な理由で 1 回だけ数える)。
 * @param {{intent:"index"|"noindex"|"redirect"|"gone"|"absent", route:{kind:string,hops?:number,finalKind?:string,sameRegion?:boolean},
 *   sitemapHeld?:boolean (検索に出してよいが、サイトマップへ載せるのは見送っている種別),
 *   inSitemap:boolean, inLiveSitemap:boolean|null, inbound:number|null, data:"ok"|"missing"|"unread"|"none",
 *   next?:number|null (次の比較の行き先の数。比較のページでない種別は null), peerInbound?:number|null, repeated?:number, listed?:boolean|null}} row
 */
export function judgeUrl(row) {
  const reasons = [];
  if (row.intent === "gone" || row.intent === "absent") {
    if (row.route.kind !== "gone") reasons.push(row.intent === "absent" ? "wrong-region" : "gone-not-410");
  } else if (row.intent === "redirect") {
    if (row.route.kind !== "redirect") reasons.push("gone-not-410");
    else if (row.route.finalKind !== "page") reasons.push("redirect-to-dead");
    else if (row.route.sameRegion === false) reasons.push("wrong-region");
    else if ((row.route.hops ?? 1) > 1) reasons.push("redirect-chain");
  } else {
    if (row.route.kind !== "page") reasons.push("indexed-page-blocked");
    if (row.intent === "noindex" && row.inSitemap) reasons.push("sitemap-noindex");
    if (row.intent === "index") {
      if (row.data === "missing") reasons.push("data-missing");
      if (!row.inSitemap && !row.sitemapHeld) reasons.push("sitemap-gap");
      if (row.listed === false) reasons.push("not-in-category-list");
      if (row.inbound === 0) reasons.push("orphan");
      if (row.peerInbound === 0) reasons.push("no-peer-inbound");
      if (row.next === 0) reasons.push("no-next-comparison");
      if (row.repeated > 0) reasons.push("repeated-next-link");
      if (row.data === "unread") reasons.push("body-unread");
      if (row.inSitemap && row.inLiveSitemap === false) reasons.push("not-in-live-sitemap");
      if (row.inSitemap && row.inLiveSitemap === null) reasons.push("live-sitemap-unread");
    }
  }
  const fix = reasons.find((r) => REASONS[r].verdict === "fix");
  const primary = fix ?? reasons[0] ?? null;
  return { verdict: primary ? REASONS[primary].verdict : "ok", reason: primary, reasons };
}

/** パスの何番目の区切りが同じか (/areas/{2}/cities/{4}、/areas/{2}/{3}、/municipalities/ranking/{3}/{4}) */
const same = (from, to, i, j = i) => from.split("/")[i] === to.split("/")[j];
const always = () => true;

/**
 * 次の比較として数える行き先。種別ごとに「同じ地域・同じ指標・同じ分野のまま比べ続けられる」ものだけを挙げる。
 * ここに無い種別 (一覧の入口・地図・商品など) は比較のページではないので数えない。
 */
export const NEXT_COMPARISONS = Object.freeze({
  // 本文の関連ランキングは同じ分野の指標から選ぶ
  ranking: { ranking: always },
  "municipality-ranking": { "municipality-ranking": always, "municipality-pref-ranking": (f, t) => same(f, t, 3) },
  // 同じ指標の別の県か、同じ県の別の指標
  "municipality-pref-ranking": { "municipality-pref-ranking": (f, t) => same(f, t, 3) || same(f, t, 4) },
  area: { "area-theme": (f, t) => same(f, t, 2), city: (f, t) => same(f, t, 2) },
  "area-theme": { "area-theme": (f, t) => same(f, t, 2) || same(f, t, 3) },
  "area-theme-cities": { "municipality-pref-ranking": (f, t) => same(f, t, 2, 4), "municipality-ranking": always },
  city: { city: (f, t) => same(f, t, 2), "city-theme": (f, t) => same(f, t, 4) },
  "city-theme": { "municipality-pref-ranking": (f, t) => same(f, t, 2, 4), "municipality-ranking": always },
  theme: { ranking: always, "area-theme": (f, t) => same(f, t, 2, 3) },
  "municipality-theme": { "municipality-ranking": always },
  // 変遷の地図は、同じ交通網の別の地域・別の交通網へ
  "geo-history": { "geo-history": always },
  category: { ranking: always },
  survey: { ranking: always, "municipality-ranking": always },
  tag: { blog: always },
  blog: { blog: always, ranking: always, "municipality-ranking": always, theme: always, geo: always },
});

/** 1 ページの次の比較の行き先の数。比較のページでない種別は null (0 と区別する)。共通の枠のリンクは呼び元が除く。 */
export function countNextComparisons(url, targets, typeOf) {
  const rules = NEXT_COMPARISONS[typeOf(url)];
  if (!rules) return null;
  let count = 0;
  for (const to of targets) if (to !== url && rules[typeOf(to)]?.(url, to)) count++;
  return count;
}

/** 同じ種別のページからの入リンクの数 (比較の連なりから外れたページを見つける)。 */
export function countPeerInbound(next, typeOf, type) {
  const counts = new Map();
  for (const [from, targets] of next) {
    if (typeOf(from) !== type) continue;
    for (const to of targets) if (typeOf(to) === type) counts.set(to, (counts.get(to) ?? 0) + 1);
  }
  return counts;
}

/** URL の母集団を全部数えている種別。ここの種別で母集団に無い URL は、まだ公開していないページ */
const CLOSED_TYPES = new Set(["ranking", "blog", "tag", "theme", "area", "area-theme", "city", "city-theme", "category", "survey", "municipality-ranking", "municipality-pref-ranking", "municipality-theme", "product", "geo-datasets", "geo-layer"]);

/**
 * 公開ページの HTML が指すリンク先の問題。問題が無ければ null。
 * route は followRedirects の結果、type は routes の台帳の種別。検索の条件やページ番号だけが違う URL は公開ページへのリンク。
 */
export function linkProblem(target, { published, route, type }) {
  if (published.has(target)) return null;
  if (route.kind === "redirect") return route.finalKind === "page" ? "転送" : "転送先が無い";
  if (route.kind === "gone") return "410";
  if (type === "unknown") return "ルートに無い";
  return CLOSED_TYPES.has(type) && !published.has(target.split(/[?#]/)[0]) ? "未公開" : null;
}

/** 種別ごとの件数。合計が母数と一致しない・同じ URL が 2 回あるときは落とす (件数の説明に使えない結果を出さない)。 */
export function summarizeUrls(rows) {
  const seen = new Set();
  const byType = {};
  const totals = { total: 0, ok: 0, fix: 0, unverified: 0 };
  const reasons = {};
  for (const row of rows) {
    if (seen.has(row.url)) throw new Error(`同じ URL が母集団に 2 回ある: ${row.url}`);
    seen.add(row.url);
    if (!VERDICTS.includes(row.verdict)) throw new Error(`判定の無い URL: ${row.url}`);
    const t = (byType[row.type] ??= { total: 0, ok: 0, fix: 0, unverified: 0, index: 0, noindex: 0, sitemap: 0, maxDepth: null, unreachable: 0, orphan: 0, repeated: 0, next: { has: 0, none: 0, notCompared: 0 } });
    t.total++;
    if (row.intent === "index" && row.inbound === 0) t.orphan++;
    if (row.repeated > 0) t.repeated++;
    t.next[typeof row.next !== "number" ? "notCompared" : row.next > 0 ? "has" : "none"]++;
    t[row.verdict]++;
    totals.total++;
    totals[row.verdict]++;
    if (row.intent === "index") t.index++;
    if (row.intent === "noindex") t.noindex++;
    if (row.inSitemap) t.sitemap++;
    if (row.depth === null && row.intent === "index") t.unreachable++;
    if (typeof row.depth === "number") t.maxDepth = Math.max(t.maxDepth ?? 0, row.depth);
    if (row.reason) reasons[row.reason] = (reasons[row.reason] ?? 0) + 1;
  }
  if (totals.ok + totals.fix + totals.unverified !== totals.total) throw new Error("判定の合計が母数と一致しない");
  return { totals, byType, reasons };
}

/**
 * ホームからの最短クリック数と、URL ごとの入リンク。
 * outlinks は「そのページの HTML に出るリンク」だけを返すこと (開くまで描かれないメニューのリンクは入れない)。
 * @param {Iterable<string>} pages 検査する URL と、途中を通るだけの URL (ページ送りなど)
 * @param {(url:string)=>Iterable<string>} outlinks
 * onUnknown(from, to) は、検査する集合に無い URL を指すリンク (転送・410 の候補) を受け取る。
 * @param {{start?:string, typeOf?:(url:string)=>string, onUnknown?:(from:string,to:string)=>unknown}} [options]
 * @returns {{depth:Map<string,number>, inbound:Map<string,{count:number,types:Set<string>}>, next:Map<string,Set<string>>}} next は URL ごとの行き先
 */
export function measureReach(pages, outlinks, { start = "/", typeOf = (_url) => "page", onUnknown = (_from, _to) => {} } = {}) {
  const known = new Set(pages);
  const inbound = new Map([...known].map((u) => [u, { count: 0, types: new Set() }]));
  const next = new Map();
  for (const from of known) {
    const seen = new Set();
    for (const to of outlinks(from)) {
      if (to === from || seen.has(to)) continue;
      if (!known.has(to)) {
        onUnknown(from, to);
        continue;
      }
      seen.add(to);
      const hit = inbound.get(to);
      hit.count++;
      hit.types.add(typeOf(from));
    }
    next.set(from, seen);
  }
  const depth = new Map();
  if (known.has(start)) depth.set(start, 0);
  let frontier = known.has(start) ? [start] : [];
  while (frontier.length) {
    const upcoming = [];
    for (const from of frontier) {
      for (const to of next.get(from)) {
        if (depth.has(to)) continue;
        depth.set(to, depth.get(from) + 1);
        upcoming.push(to);
      }
    }
    frontier = upcoming;
  }
  return { depth, inbound, next };
}

/**
 * 転送を最後までたどる。resolve は 1 回分の応答 ({kind:"page"|"gone"|"redirect", location?}) を返す関数。
 */
export function followRedirects(url, resolve, max = 5) {
  let current = url;
  let hops = 0;
  const visited = new Set([url]);
  for (;;) {
    const step = resolve(current);
    if (step.kind !== "redirect") {
      return { kind: hops ? "redirect" : step.kind, hops, final: current, finalKind: step.kind };
    }
    hops++;
    current = step.location;
    if (visited.has(current) || hops >= max) return { kind: "redirect", hops, final: current, finalKind: "loop" };
    visited.add(current);
  }
}

/** URL の中の都道府県コード (5 桁・末尾 000)。転送の前後で地域が変わっていないかを見るために使う。 */
export function regionOf(url) {
  const [path, query = ""] = url.split("?");
  const inPath = path.split("/").find(isPrefectureAreaCode);
  const inQuery = new URLSearchParams(query).get("pref");
  if (inPath) return inPath;
  if (!inQuery) return null;
  return /^\d{2}$/.test(inQuery) ? prefectureAreaCodeOf(inQuery) : inQuery;
}

/** 転送の前に地域が指定されていたのに、後で別の地域になる・地域が消えるなら false。 */
export function keepsRegion(from, to) {
  const before = regionOf(from);
  return before === null || regionOf(to) === before;
}

/** 検査の基準の件数と現行の件数の差。基準の無い種別は差を出さない (0 と区別する)。 */
export function comparePopulation(baseline, current) {
  return Object.entries(baseline).map(([type, before]) => {
    const after = current[type] ?? null;
    return { type, before, after, diff: after === null ? null : after - before };
  });
}

/** 県内ランキングの公開の束ごとの件数。束の合計は母数と一致させる。 */
export function groupByWave(rows, waveOf) {
  const groups = new Map();
  for (const row of rows) {
    const wave = waveOf(row);
    if (!wave) throw new Error(`公開の束が分からない URL: ${row.url}`);
    const g = groups.get(wave) ?? { wave, pages: 0, inLiveSitemap: 0, liveUnread: 0, shown: 0, clicked: 0, impressions: 0, clicks: 0, notIndexed: 0 };
    g.pages++;
    if (row.inLiveSitemap === true) g.inLiveSitemap++;
    if (row.inLiveSitemap === null) g.liveUnread++;
    if (row.search) {
      g.shown++;
      g.impressions += row.search.impressions;
      g.clicks += row.search.clicks;
      if (row.search.clicks > 0) g.clicked++;
    }
    if (row.registration?.startsWith("未登録")) g.notIndexed++;
    groups.set(wave, g);
  }
  return [...groups.values()];
}
