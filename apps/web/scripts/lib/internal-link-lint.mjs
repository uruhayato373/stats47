import { isPrefectureAreaCode } from "../../../../packages/area/mirror/prefectures.cjs";
/**
 * internal-link-lint — 記事内部リンクの「リンク先が実在するか」を決定的に検査する
 *
 * 背景 (2026-07-24 実測): ブログ 424 記事が参照する `/ranking/<key>` 579 件のうち 37 件が
 * 到達不能だった。内訳は **soft 404 が 29 件 (HTTP 200 + タイトル「ランキングが見つかりません」)** と
 * 410 Gone が 8 件。soft 404 は HTTP ステータスを見る検査を素通りするため、
 * `nextjs-ssg-preservation.md` の smoke-test と同じく **status ではなく実在集合 / タイトル**で判定する。
 *
 * 二層構成:
 *   ① 本ファイル (オフライン・ネットワーク不要) … repo 内の key 集合と突合。pre-commit / 公開 CI 用。
 *      判定できる型に限定し、確実に壊れているものだけ blocker にする (誤検知ゼロを優先)。
 *   ② audit-internal-links.mjs (ネットワーク) … 全リンクを live で GET しタイトル判定。週次の全量監査。
 *
 * オフラインで判定する型と根拠:
 *   /ranking/<key> … GONE_RANKING_KEYS にあれば 410 / KNOWN_RANKING_KEYS にも metric config にも
 *                    無ければ soft 404 (38 件の live 実測に対し 38/38 一致・誤検知 0)。
 *                    定義はあるが非公開 (生成索引 data/content/pages/ranking-*.json の published:false) で、
 *                    転送の台帳にも無ければ 410
 *   /blog/<slug>   … GONE_BLOG_SLUGS にあれば 410
 *   /category/<key>… カテゴリマスタ (17 軸) 外なら 404
 *   /areas/<code>  … 01000-47000 以外なら 410
 *   /themes/<slug> … ThemeCatalog から生成した IndicatorSet の theme key 外なら 410
 *   /municipalities/ranking/<key>[/<県コード>]
 *                  … 生成索引 data/content/pages/municipality-ranking-*.json の published 外なら 404。
 *                    県別は MUNICIPALITY_PREFECTURE_RANKING_KEYS 外の key・47 県外のコードなら 404
 *   /correlation    … 廃止したページ (apps/web/src/lib/retired-path.ts) なので必ず 410
 * **blog 記事の実在** と tag / survey は ② に委ねる (公開 slug 集合が repo に無く R2 参照が要るため)。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PREF_AREA_CODES, to2DigitPrefCode } from "../../../../packages/area/mirror/prefectures.cjs";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";

/**
 * リポジトリルートを上方向に探索して決める。
 * 相対段数 ("../../../..") 固定や cwd 依存にすると、vitest / pre-commit / CI で
 * 解決に失敗しても **例外にならず空集合になり、lint が黙って全通しする** (fail-open)。
 * それが一番危険なので、マーカーで確実に特定し、見つからなければ即座に落とす。
 */
function findRepoRoot() {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 10; i++) {
    if (
      fs.existsSync(path.join(dir, "package.json")) &&
      fs.existsSync(path.join(dir, ".claude")) &&
      fs.existsSync(path.join(dir, "packages"))
    ) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error("internal-link-lint: リポジトリルートを特定できませんでした");
}

const ROOT = findRepoRoot();

const SOURCES = {
  knownRankingKeys: "packages/ranking/src/config/known-ranking-keys.ts",
  // 410 と 301 の一覧は URL の履歴の台帳 (data/site/url-history/) が正本
  goneRankingKeys: datasetPath("site.gone-ranking-keys"),
  goneBlogSlugs: datasetPath("site.gone-blog-slugs"),
  blogRedirects: datasetPath("site.blog-redirects"),
  categoryKeys: datasetPath("categories.master"),
  metricsDir: datasetDir("metrics.definitions"),
  themeSets: "packages/types/src/indicator-sets",
  geoAnalyses: datasetPath("geo.analyses"),
  geoSourcePages: datasetPath("geo.source-pages"),
  // KNOWN_MUNICIPALITY_RANKING_KEYS は TS で計算される集合なので、sync-content-catalog.ts が
  // それを published に焼き込んだ生成索引を読む (鮮度は npm run content:check が検査する)
  // 県ランキングの索引は key の頭文字で分かれている (ranking-a.json など)。置き場ごと渡して全部読む
  rankingPagesDir: datasetDir("content.pages"),
  rankingRedirects: datasetPath("site.ranking-redirects"),
  municipalityPrefectureRankingKeys: datasetPath("municipalities.prefecture-ranking"),
};

/**
 * 二重引用符で囲まれた kebab-case 文字列を集合として取り出す。
 * ファイルが無いときは黙って空集合を返さず落とす (空集合 = lint が全リンクを正常と誤認する)。
 */
function readQuotedSet(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`internal-link-lint: 参照元が見つかりません: ${relPath}`);
  }
  const src = fs.readFileSync(abs, "utf8");
  return new Set([...src.matchAll(/"([a-z0-9][a-z0-9-]*)"/g)].map((m) => m[1]));
}

/**
 * 台帳 JSON の配列から ID を集合として取り出す。ファイルが無い・1 件も読めないときは落とす
 * (空集合 = lint が全リンクを正常と誤認する)。
 */
function readLedgerSet(relPath, listField, idField) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`internal-link-lint: 参照元が見つかりません: ${relPath}`);
  }
  const ids = new Set(JSON.parse(fs.readFileSync(abs, "utf8"))[listField].map((row) => row[idField]));
  if (!ids.size) throw new Error(`internal-link-lint: ${relPath} から ${listField}[].${idField} を 1 件も読めません`);
  return ids;
}

/** 必須ファイルを読む (無ければ落とす) */
function readRequired(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`internal-link-lint: 参照元が見つかりません: ${relPath}`);
  }
  return fs.readFileSync(abs, "utf8");
}

/** ページの索引 (data/content/pages/) のうち、名前が合うファイルを全部読む */
function readPages(pattern) {
  return fs.readdirSync(path.join(ROOT, SOURCES.rankingPagesDir))
    .filter((name) => pattern.test(name)).sort()
    .flatMap((name) => JSON.parse(readRequired(path.join(SOURCES.rankingPagesDir, name))).pages);
}

let cache = null;
function loadKeySets() {
  if (cache) return cache;

  const known = readQuotedSet(SOURCES.knownRankingKeys);
  // KNOWN_RANKING_KEYS は R2 からの生成物で stale になりうるため metric config も実在扱いにする
  const metricsDir = path.join(ROOT, SOURCES.metricsDir);
  if (fs.existsSync(metricsDir)) {
    for (const f of fs.readdirSync(metricsDir)) {
      if (f.endsWith(".ts") && !f.startsWith("index")) known.add(f.replace(/\.ts$/, ""));
    }
  }

  const categories = new Set(JSON.parse(readRequired(SOURCES.categoryKeys)).categories.map((c) => c.key));

  const areaCodes = new Set(PREF_AREA_CODES);

  // ThemeCatalog が生成した JSON リテラルを読む。定数名や spread の名前から slug を推定しない。
  const themes = new Set();
  for (const filename of fs.readdirSync(path.join(ROOT, SOURCES.themeSets))) {
    if (!filename.endsWith(".ts")) continue;
    const source = readRequired(path.join(SOURCES.themeSets, filename));
    if (!source.startsWith("// AUTO-GENERATED") || !source.includes(`Source of truth: ${datasetDir("themes.catalogs")}/`)) continue;
    const literal = source.match(/export const \w+: IndicatorSet = (\{[\s\S]*?\});/);
    if (!literal) continue;
    const set = JSON.parse(literal[1]);
    if (set.usage === "theme" && typeof set.key === "string") themes.add(set.key);
  }
  if (!themes.size) throw new Error("internal-link-lint: theme IndicatorSet 集合が空です");

  // Geo 分析の slug は台帳 (geo.analyses) のキー。公開中の 7 分析すべてを実在として扱う
  const geoSlugs = new Set(Object.keys(JSON.parse(readRequired(SOURCES.geoAnalyses)).analyses));
  if (!geoSlugs.size) throw new Error('internal-link-lint: Geo analysis集合が空です');
  // 単体 GIS ページ (/geo/datasets/<dataId>) は原典ページの台帳にあるものだけが公開される
  const geoDatasetIds = new Set(JSON.parse(readRequired(SOURCES.geoSourcePages)).pages.map((page) => page.dataId));
  if (!geoDatasetIds.size) throw new Error('internal-link-lint: Geo 原典ページ集合が空です');

  const municipalityRanking = new Set(
    readPages(/^municipality-ranking-[a-z]\.json$/)
      .filter((page) => page.kind === "municipality-ranking" && page.published === true)
      .map((page) => page.key),
  );
  if (!municipalityRanking.size) throw new Error("internal-link-lint: 市区町村ランキング集合が空です");
  // 定義 (data/metrics) があっても非公開なら 410。転送のある旧 key は現行ページへ着地するので除く
  const rankingRedirected = readLedgerSet(SOURCES.rankingRedirects, "redirects", "from");
  const rankingPages = readPages(/^ranking-[a-z]\.json$/);
  if (!rankingPages.some((page) => page.published === true)) {
    throw new Error("internal-link-lint: 公開中のランキング集合が空です");
  }
  const rankingUnpublished = new Set(
    rankingPages.filter((page) => page.published === false && !rankingRedirected.has(page.key)).map((page) => page.key),
  );
  // 台帳の段階 (waves) のうち出した段階 (released) の指標だけがページになる (読み込み口 municipality-prefecture-ranking.ts と同じ選び方)
  const prefectureRankingLedger = JSON.parse(readRequired(SOURCES.municipalityPrefectureRankingKeys));
  const municipalityPrefectureRanking = new Set(
    prefectureRankingLedger.waves.filter((wave) => wave.status === "released")
      .flatMap((wave) => wave.keys),
  );
  if (!municipalityPrefectureRanking.size) {
    throw new Error("internal-link-lint: MUNICIPALITY_PREFECTURE_RANKING_KEYS が空です");
  }
  cache = {
    municipalityRanking,
    municipalityPrefectureRanking,
    municipalityPrefectureMissing: new Map(
      prefectureRankingLedger.missingPrefectures.flatMap((group) => group.keys.map((key) => [key, new Set(group.prefectures)])),
    ),
    geoSlugs,
    geoDatasetIds,
    rankingKnown: known,
    rankingUnpublished,
    // middleware は転送を 410 より先に見るので、転送のある旧 key はリンク切れではない
    rankingGone: new Set(
      [...readLedgerSet(SOURCES.goneRankingKeys, "keys", "key")].filter((key) => !rankingRedirected.has(key)),
    ),
    blogGone: readLedgerSet(SOURCES.goneBlogSlugs, "slugs", "slug"),
    // 旧 slug → 現行 slug の 301。live では 200 に着地するのでリンク切れではない
    blogRedirects: readLedgerSet(SOURCES.blogRedirects, "redirects", "from"),
    categories,
    areaCodes,
    themes,
  };
  return cache;
}

/** テスト・再読込用 */
export function resetKeySetCache() {
  cache = null;
}

/** 公開処理もリンク検査と同じ恒久終了SSOTを使う。 */
export function isGoneBlogSlug(slug) {
  return loadKeySets().blogGone.has(slug);
}

/**
 * 導出した key 集合を返す (drift 検出テスト専用)。
 * TS を実行せず正規表現で読んでいるため、正典のリネームで黙って別物を見る危険がある。
 * `apps/web/src/config/__tests__/internal-link-lint-keysets.test.ts` が正典と突合する。
 */
export function __loadKeySetsForTest() {
  resetKeySetCache();
  return loadKeySets();
}

const LINK_TYPES = ["ranking", "blog", "areas", "category", "themes", "survey", "tag", "geo", "municipalities", "correlation"];
const TYPE_RE = LINK_TYPES.join("|");
/** 自サイトの絶対 URL も内部リンクとして扱う (記事によって相対 / 絶対が混在している) */
const SITE_ORIGIN_RE = /^(?:https?:)?\/\/(?:www\.)?stats47\.jp/i;
/** 相対 `/ranking/…` と絶対 `https://stats47.jp/ranking/…` の両方を拾う前置 */
const PREFIX_RE = `(?:(?:https?:)?//(?:www\\.)?stats47\\.jp)?`;

/**
 * 記事本文から内部リンクを抽出する (source-link カード + markdown リンク)
 * 相対パスと自サイト絶対 URL の両方を対象にする。
 * @returns {{href:string,absolute:boolean,type:string,segments:string[],kind:"card"|"text",label:string}[]}
 */
export function extractInternalLinks(content) {
  const links = [];
  const push = (raw, kind, label) => {
    const absolute = SITE_ORIGIN_RE.test(raw);
    const clean = raw.replace(SITE_ORIGIN_RE, "").split(/[?#]/)[0].replace(/\/+$/, "");
    const segments = clean.split("/").filter(Boolean);
    if (!segments.length || !LINK_TYPES.includes(segments[0])) return;
    links.push({
      href: clean,
      absolute,
      type: segments[0],
      segments,
      kind,
      label: (label || "").trim(),
    });
  };

  const cardRe = new RegExp(
    `<source-link\\s+href="(${PREFIX_RE}/(?:${TYPE_RE})[^"]*)"[^>]*>([\\s\\S]*?)</source-link>`,
    "gi",
  );
  for (const m of content.matchAll(cardRe)) push(m[1], "card", m[2]);

  const mdRe = new RegExp(
    `\\[([^\\]]*)\\]\\((${PREFIX_RE}/(?:${TYPE_RE})[^)\\s]*)\\)`,
    "g",
  );
  for (const m of content.matchAll(mdRe)) push(m[2], "text", m[1]);

  return links;
}

/**
 * オフラインで確定できる「リンク切れ」を検出する
 *
 * @param {string} content 記事本文
 * @param {{blogSlugs?: Set<string>}} [opts] blogSlugs を渡すと `/blog/<slug>` の実在も検査する
 *   (公開 slug 集合は R2 `app/blog/all.json` にしか無いので、それを持つ呼び元だけが渡す。
 *    published:false の記事は live で「記事が見つかりません」になるため集合に入れないこと)
 * @returns {{blockers:string[],warnings:string[],stats:object}}
 */
export function lintInternalLinks(content, opts = {}) {
  const sets = loadKeySets();
  const blogSlugs = opts.blogSlugs instanceof Set && opts.blogSlugs.size ? opts.blogSlugs : null;
  const links = extractInternalLinks(content);
  const blockers = [];
  const warnings = [];
  const seen = new Set();
  let checked = 0;
  let broken = 0;

  for (const link of links) {
    if (seen.has(link.href)) continue;
    seen.add(link.href);
    const [type, key] = link.segments;
    const where = link.kind === "card" ? "カード" : "テキストリンク";

    if (type === "correlation") {
      checked++;
      broken++;
      blockers.push(`リンク切れ (410 Gone): ${link.href} — 廃止したページ。相関は各ランキングの「相関が高い指標」にある (${where})`);
    } else if (type === 'geo') {
      checked++;
      const parts = link.segments.slice(1);
      const validPref = (pref) => isPrefectureAreaCode(`${pref ?? ''}000`);
      const valid = parts.length === 0 ||
        (parts.length === 1 && (['compare', 'method', 'data-catalog', '2050-population'].includes(key) || sets.geoSlugs.has(key))) ||
        (parts.length === 2 && key === 'datasets' && sets.geoDatasetIds.has(parts[1])) ||
        (parts.length === 3 && key === 'data' && sets.geoSlugs.has(parts[1]) && validPref(parts[2])) ||
        (parts.length === 3 && sets.geoSlugs.has(key) && validPref(parts[1]) && ['population', 'overlap', 'audit'].includes(parts[2]));
      if (!valid) {
        broken++;
        blockers.push(`リンク切れ: ${link.href} — Geo公開ルート契約に存在しない (${where})`);
      }
    } else if (type === "municipalities") {
      // 検査するのは市区町村ランキングだけ (/municipalities・/municipalities/themes は対象外)
      if (key !== "ranking") continue;
      const [rankingKey, prefCode, ...rest] = link.segments.slice(2);
      if (!rankingKey) continue;
      checked++;
      if (!sets.municipalityRanking.has(rankingKey)) {
        broken++;
        blockers.push(`リンク切れ (404): ${link.href} — 公開中の市区町村ランキング key ではない (${where})`);
      } else if (prefCode !== undefined && !sets.municipalityPrefectureRanking.has(rankingKey)) {
        broken++;
        blockers.push(
          `リンク切れ (404): ${link.href} — 県別ページの対象 (MUNICIPALITY_PREFECTURE_RANKING_KEYS) ではない (${where})`,
        );
      } else if (prefCode !== undefined && (!sets.areaCodes.has(prefCode) || rest.length)) {
        broken++;
        blockers.push(`リンク切れ (404): ${link.href} — 都道府県コード (01000-47000) の県別ページではない (${where})`);
      } else if (prefCode !== undefined && sets.municipalityPrefectureMissing.get(rankingKey)?.has(to2DigitPrefCode(prefCode))) {
        broken++;
        blockers.push(`リンク切れ (410): ${link.href} — 値のある自治体が少なく県別ページが無い県 (${where})`);
      }
    } else if (type === "ranking") {
      if (!key) continue;
      checked++;
      if (sets.rankingGone.has(key)) {
        broken++;
        blockers.push(`リンク切れ (410 Gone): ${link.href} — GONE_RANKING_KEYS 掲載 (${where})`);
      } else if (sets.rankingUnpublished.has(key)) {
        broken++;
        blockers.push(`リンク切れ (410 Gone): ${link.href} — 非公開のランキング。出典は本文に書くか、公開中のランキングを指す (${where})`);
      } else if (sets.rankingKnown.size && !sets.rankingKnown.has(key)) {
        broken++;
        blockers.push(
          `リンク切れ (soft 404): ${link.href} — 実在しない ranking key。HTTP 200 で「ランキングが見つかりません」が返る (${where})`,
        );
      }
    } else if (type === "blog") {
      if (!key) continue;
      checked++;
      if (sets.blogGone.has(key)) {
        broken++;
        blockers.push(`リンク切れ (410 Gone): ${link.href} — GONE_BLOG_SLUGS 掲載 (${where})`);
      } else if (blogSlugs && !blogSlugs.has(key) && !sets.blogRedirects.has(key)) {
        broken++;
        blockers.push(
          `リンク切れ: ${link.href} — 公開記事に存在しない (未公開 published:false / 削除済み)。HTTP 200 で「記事が見つかりません」が返る (${where})`,
        );
      }
    } else if (type === "category") {
      if (!key) continue;
      checked++;
      if (sets.categories.size && !sets.categories.has(key)) {
        broken++;
        blockers.push(`リンク切れ: ${link.href} — カテゴリマスタ 17 軸に存在しない (${where})`);
      }
    } else if (type === "areas") {
      if (!key) continue;
      checked++;
      if (!sets.areaCodes.has(key)) {
        broken++;
        blockers.push(`リンク切れ: ${link.href} — 都道府県コード (01000-47000) ではない (${where})`);
      }
    } else if (type === "themes") {
      if (!key) continue;
      checked++;
      if (sets.themes.size && !sets.themes.has(key)) {
        broken++;
        blockers.push(`リンク切れ (410 Gone): ${link.href} — 実在しないテーマ slug (${where})`);
      }
    }
    // blog 記事の実在 / tag / survey は audit-internal-links.mjs (ネットワーク) が担当
  }

  return {
    blockers,
    warnings,
    stats: {
      internalLinksTotal: links.length,
      internalLinksUnique: seen.size,
      internalLinksChecked: checked,
      internalLinksBroken: broken,
    },
  };
}
