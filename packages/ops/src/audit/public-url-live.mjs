/** ページ種別ごとに 1 件の代表。全件の判定は静的な検査が持ち、ここは規則が実物と合うかを確かめるだけ。 */
export const LIVE_REPRESENTATIVES = Object.freeze([
  "/",
  "/ranking",
  "/areas",
  "/themes",
  "/municipalities",
  "/blog",
  "/blog/tags",
  "/survey",
  "/geo",
  "/geo/layers",
  "/geo/compare",
  "/geo/history",
  "/geo/ic-population",
  "/geo/population-flood-risk",
  "/geo/history/expressway",
  "/geo/history/railway/kanto",
  "/geo/datasets/N02",
  "/products",
  "/products/data-muni-manufacturing",
  "/about",
  "/search",
  "/category/economy",
  "/category/economy/compare",
  "/survey/census",
  "/themes/population-dynamics",
  "/tag/教育",
  "/blog/{latest-article}",
  "/ranking/manufacturing-shipment-amount",
  "/municipalities/themes/population-dynamics",
  "/municipalities/ranking/manufacturing-shipment-amount",
  "/municipalities/ranking/manufacturing-shipment-amount/23000",
  "/municipalities/ranking/junior-high-school-students-count/04000",
  "/areas/23000",
  "/areas/23000/population-dynamics",
  "/areas/23000/population-dynamics/cities",
  "/areas/23000/cities/23100",
  "/areas/23000/cities/23100/population-dynamics",
]);

const NOT_FOUND_TITLE = /(見つかりません|ページが存在しません|not found)/i;

const unescape = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

const flatten = (node) => (Array.isArray(node) ? node.flatMap(flatten) : node?.["@graph"] ? flatten(node["@graph"]) : node ? [node] : []);

/** 構造化データの、ページの中身と食い違っている点。必須項目の全検査ではなく、参照先が壊れると困る項目だけを見る。 */
function structuredDataProblems(blocks, { canonical, text }) {
  const problems = [];
  for (const block of blocks) {
    if (block === null) {
      problems.push("構造化データの JSON を読めない");
      continue;
    }
    for (const node of flatten(block)) {
      const type = [node["@type"]].flat()[0];
      if (!type) problems.push("構造化データに @type が無い");
      if (type === "Dataset") {
        if (!node.name || !node.description) problems.push("Dataset に名前か説明が無い");
        if (canonical && node.url && node.url !== canonical) problems.push(`Dataset の url が正規 URL と違う (${node.url})`);
      }
      if (type === "BreadcrumbList") {
        const positions = (node.itemListElement ?? []).map((i) => i.position);
        if (positions.some((p, i) => p !== i + 1)) problems.push("パンくずの順番が 1 から連続していない");
      }
      if (type === "Article" || type === "BlogPosting") {
        if (!node.datePublished) problems.push("記事の公開日が無い");
        else if (node.dateModified && node.dateModified < node.datePublished) problems.push("記事の更新日が公開日より古い");
        if (node.headline && !text.includes(node.headline.slice(0, 12))) problems.push("記事の構造化データの題が本文に無い");
      }
    }
  }
  return problems;
}

/** HTML 1 枚から、リンク・正規 URL・robots・構造化データを読む (実行後の DOM ではなく、配信された HTML を見る)。 */
export function inspectPageHtml(html, origin) {
  const body = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
  const links = new Set();
  for (const m of body.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
    const href = unescape(m[1]).replace(origin, "").split("#")[0];
    if (href === "" && m[1].startsWith(origin)) links.add("/");
    if (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/api/")) links.add(href);
  }
  const tag = (re) => html.match(re)?.[0].match(/(?:content|href)="([^"]*)"/)?.[1] ?? null;
  const canonical = tag(/<link[^>]*rel="canonical"[^>]*>/);
  const robots = tag(/<meta[^>]*name="robots"[^>]*>/) ?? "";
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => {
    try {
      return JSON.parse(m[1]);
    } catch {
      return null;
    }
  });
  const text = body.replace(/<[^>]+>/g, "");
  return {
    links: [...links],
    canonical: canonical === null ? null : unescape(canonical),
    noindex: /noindex/.test(robots),
    notFound: NOT_FOUND_TITLE.test(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""),
    structuredDataTypes: [...new Set(blocks.flatMap(flatten).map((n) => [n["@type"]].flat()[0]))].sort(),
    structuredDataProblems: structuredDataProblems(blocks, { canonical, text: unescape(text) }),
  };
}
