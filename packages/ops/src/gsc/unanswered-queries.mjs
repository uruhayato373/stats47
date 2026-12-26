#!/usr/bin/env node
/**
 * 都道府県の統計を探している検索語のうち、対応する指標もページも見つからないものを抜き出す (読み取り専用)。
 *
 *   npm run gsc:unanswered                      # 記録の全部の週・表示 10 回以上
 *   npm run gsc:unanswered -- --min 5 --limit 200 --near   # しきい値と、近いページがある語も出す
 *   npm run gsc:unanswered -- --json
 *
 * 入力: data/gsc/snapshots/<週>/queries.csv と page-queries.csv (各週は 28 日。隣の週は重なるので、足さずに最大値を取る)、
 * data/content/pages/ (公開ページの題)、data/metrics/ の指標の題・副題・表示名、data/themes/catalogs/ の別名。
 * 判定は文字の一致だけで、意味は読まない。「ページ無し」は候補であり、人が語と近いページを読んで確かめる。
 * GSC は匿名化した検索語を返さないので、ここに出ないことは需要が無いことを意味しない。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { datasetDir } from "../../../../config/datasets.mjs";
import { parseCsv } from "../metrics/lib/measurement-cycle.mjs";

const ROOT = resolve(fileURLToPath(new URL("../../../../", import.meta.url)));
/** 県の答えになるページの種類。市区町村・県の個別ページは県どうしの順位を答えないので使わない */
const ANSWER_KINDS = new Set(["ranking", "blog", "theme", "geo", "survey", "tag", "category"]);

/** 県別の順位を探している語 */
const INTENT = /都道府県|県別|ランキング|県民|一番|1位|ワースト|全国順位/;
/** 県の統計では答えない語 */
const OUT_OF_SCOPE = /市町村|市区町村|市区|区別|世界|海外|各国|国別|高校|大学|偏差値|選手|芸能|企業ランキング|株価/;
/** 語の中身を表さない部分。長いものから順に落とす */
const FILLER = /最下位|上位\d*|下位\d*|ベスト\d*|\d番目に?|(を|が)?(最も|もっとも)?(多く)?(受け取って(いる|る)?|受けている|受けとっている|もらって(いる|る)?)|(はどこ)?(です|でしょう)か|最も|もっとも|現在|今年の?|47|都道府県別?|県別|全国順位|全国|日本一|日本|ランキング|らんきんぐ|順位|一覧|比較|最新版?|データ|推移|グラフ|地図|マップ|多い県?|少ない県?|高い県?|低い県?|県民|一番|ワースト|トップ\d*|top\d*|[12]位|(19|20)\d\d(年度?|版)?|令和\d+年?度?|どこ|教えて|おすすめ|とは|[?？!！「」。、・]/g;
/** 同じ意味の書き方をそろえる (左を右へ)。指標の題の側にも当てる */
const VARIANTS = [
  [/都\s*道\s*府\s*県/g, "都道府県"], [/人口比で?/g, ""], [/(の|な)?数が|の数/g, " "], [/長寿県?|短命県?/g, "平均寿命"], [/ゴミ/g, "ごみ"],
  [/工業(地帯)?(の)?(生産|出荷)額|工業出荷/g, "製造品出荷額"], [/水揚げ量?|水揚量/g, "漁獲量"], [/\([^)]*\)/g, " "], [/美容院|美容室/g, "美容所"], [/蕎麦/g, "そば"], [/鰹節/g, "かつお節"], [/味噌/g, "みそ"],
  [/持ち家/g, "持家"], [/持家率/g, "持家比率"], [/割合|比率|率/g, "率"], [/消費量|消費額|消費支出額?|支出額|支出|購入量|購入額/g, " 消費"],
  [/店舗数|店舗|店の数|店数/g, "店"], [/ぎょうざ|ギョウザ|ぎょーざ/g, "餃子"], [/すし|鮨/g, "寿司"], [/たばこ|タバコ|煙草/g, "喫煙"],
  [/こども/g, "子ども"], [/子供/g, "子ども"], [/らーめん|中華そば/g, "ラーメン"], [/お酒|酒類/g, "酒"], [/ガン|癌/g, "がん"],
  [/りんご|林檎/g, "リンゴ"], [/みかん/g, "ミカン"], [/いちご|苺/g, "イチゴ"], [/まぐろ/g, "マグロ"], [/人口あたり|人口当たり|人口\d+万?人(当たり|あたり)/g, ""],
  [/(当たり|あたり)/g, ""], [/件数/g, "件"],
];

export function normalize(text) {
  let out = String(text ?? "").normalize("NFKC").toLowerCase();
  for (const [from, to] of VARIANTS) out = out.replace(from, to);
  return out;
}

/** 検索語を、中身を表す語の並びにする。同じ中身の書き方違いは同じ並びになる。 */
export function coreTerms(query) {
  return [...new Set(normalize(query).split(/\s+/).map((t) => t.replace(FILLER, "").replace(/(^[のはがでをと県別]+)|([のはがでをと県別]+$)/g, "")).filter((t) => t && !/^[量数額]$/.test(t)))].sort();
}

export const isPrefectureStatQuery = (query) => INTENT.test(query) && !OUT_OF_SCOPE.test(query);

const bigrams = (s) => (s.length < 2 ? [s] : Array.from({ length: s.length - 1 }, (_, i) => s.slice(i, i + 2)));

/** 語の並びにいちばん近いページ。score 1 = 全部の語が 1 ページの題・別名に含まれる。 */
export function bestMatch(terms, documents) {
  const grams = terms.flatMap(bigrams);
  let best = { score: 0, document: null };
  for (const document of documents) {
    if (terms.every((t) => document.text.includes(t))) return { score: 1, document };
    const score = (grams.filter((g) => document.text.includes(g)).length / grams.length) * 0.99;
    if (score > best.score) best = { score, document };
  }
  return best;
}

/** 近いページがある (題の書き方が違うだけの可能性が高い) とみなす下限 */
export const NEAR_SCORE = 0.7;

/** 週ごとの行 (query, clicks, impressions) を語の並びでまとめる。同じ語は週の最大値 (28 日窓は重なる)。 */
export function groupQueries(rows) {
  const byQuery = new Map();
  for (const row of rows) {
    if (!isPrefectureStatQuery(row.query)) continue;
    const cell = byQuery.get(row.query) ?? { query: row.query, clicks: 0, impressions: 0 };
    cell.clicks = Math.max(cell.clicks, Number(row.clicks));
    cell.impressions = Math.max(cell.impressions, Number(row.impressions));
    byQuery.set(row.query, cell);
  }
  const groups = new Map();
  for (const cell of byQuery.values()) {
    const terms = coreTerms(cell.query);
    if (!terms.length) continue;
    const key = terms.join(" ");
    const group = groups.get(key) ?? { terms, clicks: 0, impressions: 0, queries: [] };
    group.clicks += cell.clicks;
    group.impressions += cell.impressions;
    group.queries.push(cell);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.impressions - a.impressions);
}

function readCsvParts(file) {
  if (!existsSync(file)) return [];
  const rows = parseCsv(readFileSync(file, "utf8"));
  for (let n = 2; existsSync(file.replace(/\.csv$/, `.part${n}.csv`)); n++) rows.push(...parseCsv(readFileSync(file.replace(/\.csv$/, `.part${n}.csv`), "utf8")));
  return rows;
}

/** 公開ページの題に、指標の副題・表示名とテーマの別名を足した照合の対象 */
export async function loadDocuments(root = ROOT) {
  const { require: requireTs } = await import("tsx/cjs/api");
  const { METRICS_REGISTRY } = requireTs("../../../data-configs/src/registry.ts", import.meta.url);
  const pagesDir = join(root, datasetDir("content.pages"));
  const documents = [];
  for (const file of readdirSync(pagesDir)) {
    if (file.startsWith("area-") || file === "city.json") continue;
    for (const page of JSON.parse(readFileSync(join(pagesDir, file), "utf8")).pages) {
      if (!ANSWER_KINDS.has(page.kind) || page.published === false) continue;
      const metric = page.kind === "ranking" ? METRICS_REGISTRY[page.key] : null;
      const names = [page.title, metric?.title, metric?.subtitle, metric?.displayName, metric?.description];
      documents.push({ id: page.href, title: page.title, text: normalize(names.filter(Boolean).join(" ")) });
    }
  }
  const catalogs = join(root, datasetDir("themes.catalogs"));
  for (const file of readdirSync(catalogs)) {
    const theme = JSON.parse(readFileSync(join(catalogs, file), "utf8"));
    documents.push({ id: `/themes/${theme.key}`, title: theme.title, text: normalize([theme.title, theme.description, ...(theme.keywords ?? [])].join(" ")) });
  }
  return documents;
}

export async function main(argv = process.argv.slice(2)) {
  const { values: o } = parseArgs({ args: argv, options: {
    min: { type: "string", default: "10" }, limit: { type: "string", default: "60" }, near: { type: "boolean", default: false }, json: { type: "boolean", default: false },
  } });
  const dir = join(ROOT, datasetDir("gsc.snapshots"));
  const weeks = readdirSync(dir).filter((w) => /^\d{4}-W\d{2}$/.test(w) && existsSync(join(dir, w, "queries.csv"))).sort();
  if (!weeks.length) throw new Error("queries.csv のある週が無い");
  const groups = groupQueries(weeks.flatMap((w) => readCsvParts(join(dir, w, "queries.csv"))));
  const documents = await loadDocuments();
  const landing = new Map(readCsvParts(join(dir, weeks.at(-1), "page-queries.csv")).map((r) => [r.query, r.page.replace("https://stats47.jp", "")]));
  const results = groups.filter((g) => g.impressions >= Number(o.min)).map((g) => {
    const match = bestMatch(g.terms, documents);
    const top = [...g.queries].sort((a, b) => b.impressions - a.impressions)[0].query;
    return { term: g.terms.join(" "), impressions: g.impressions, clicks: g.clicks, query: top, status: match.score === 1 ? "covered" : match.score >= NEAR_SCORE ? "near" : "none",
      nearest: match.document?.id ?? null, nearestTitle: match.document?.title ?? null, landing: landing.get(top) ?? null };
  });
  const count = (status) => results.filter((r) => r.status === status).length;
  const summary = { weeks: [weeks[0], weeks.at(-1)], terms: results.length, covered: count("covered"), near: count("near"), none: count("none") };
  const listed = results.filter((r) => r.status === "none" || (o.near && r.status === "near")).slice(0, Number(o.limit));
  if (o.json) return void console.log(JSON.stringify({ ...summary, results: listed }, null, 2));
  console.log(`${summary.weeks.join("〜")} の県の統計を探す語 ${summary.terms} 件 (表示 ${o.min} 回以上): ページあり ${summary.covered} / 近いページあり ${summary.near} / ページ無し ${summary.none}`);
  console.log("\n| 語 | 表示 | クリック | 検索語の例 | 判定 | いちばん近いページ | 検索の着地 |\n|---|---:|---:|---|---|---|---|");
  for (const r of listed) console.log(`| ${r.term} | ${r.impressions} | ${r.clicks} | ${r.query.replaceAll("|", "\\|")} | ${r.status} | ${r.nearestTitle ?? "-"} | ${r.landing ?? "-"} |`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
