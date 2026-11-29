/**
 * notebooklm-seo — Claude を使わない SEO 文案レーンの決定的な部品 (選ぶ・問う・検査する・当てる)。
 *
 * 文案を作るのは NotebookLM (Mac の `~/bin/notebooklm`)。このモジュールは LLM を呼ばず、
 *   1. search-growth の候補から、書き換え先の台帳があるページを順に選ぶ
 *   2. 現在の seoTitle / seoDescription と GSC の実測から質問文を組み立てる
 *   3. 返答の JSON を検査し、通った案だけを keyword-review の applyTextPatches で当てる
 * を担う。I/O と NotebookLM の呼び出しは入口 (.claude/scripts/notebooklm/seo-proposals.mjs) が持つ。
 *
 * 検査は「新しい事実を書かせない」に寄せる。現在の文面は seo-meta-facts の事実照合を通っているので、
 * 案に現在の文面に無い数値・県名が出たら捨てる (言い換えだけを許す)。ほかに文字数・NG ワード・
 * 指標名の保持・変更の有無を見る。文字数の幅は 2026-11-29 の data/metrics の実測 (seoTitle p5〜p95 = 17〜34 字、
 * seoDescription 59〜70 字) に余裕を持たせたもの。
 */
import ts from "typescript";
import { createRequire } from "node:module";
import { applyTextPatches } from "./keyword-review.mjs";

const require = createRequire(import.meta.url);
const { PREF_NAMES, PREFECTURE_COUNT } = require("../../../area/mirror/prefectures.cjs");

export const TARGET_TYPES = Object.freeze(["ctr-opportunity", "striking-distance"]);
export const COPY_FIELDS = Object.freeze(["seoTitle", "seoDescription"]);
export const LIMITS = Object.freeze({
  seoTitle: { min: 20, max: 40 }, // 下限 20 は keyword-review の patch の規則 (newText 20 字以上) に合わせる
  seoDescription: { min: 50, max: 90 },
});
/** .claude/rules/evidence-based-judgment.md の推測表現 NG ワード (検索結果に出す文面にも使わない) */
export const NG_WORDS = Object.freeze(["のはず", "と思われる", "だろう", "と考えられる", "壊滅", "致命的", "兆候", "浸透待ち"]);

const PREF_SHORT = PREF_NAMES.map((n) => (n === "北海道" ? n : n.replace(/[都府県]$/, "")));

/**
 * 候補を書き換え可能なページに絞って上位 limit 件を返す (候補の並び = score 順を保つ)。
 * @param {object[]} candidates candidates.json の candidates
 * @param {{limit:number, excludeUrls?:Set<string>, editableFileOf:(url:string)=>string|null}} opts
 */
export function selectTargets(candidates, { limit, excludeUrls = new Set(), editableFileOf }) {
  const out = [];
  const seen = new Set();
  for (const c of candidates) {
    if (out.length >= limit) break;
    if (!TARGET_TYPES.includes(c.type) || seen.has(c.url) || excludeUrls.has(c.url)) continue;
    const file = editableFileOf(c.url);
    if (!file) continue;
    seen.add(c.url);
    const ev = Object.fromEntries((c.evidence ?? []).filter((e) => e.source === "gsc").map((e) => [e.metric, e.value]));
    out.push({ url: c.url, type: c.type, score: c.score, file, gsc: { impressions: ev.impressions ?? null, ctr: ev.ctr ?? null, position: ev.position ?? null } });
  }
  return out;
}

/** 台帳のソースから title / seoTitle / seoDescription の現在値を読む。どれかが一意に取れなければ null。 */
export function readCurrentCopy(source) {
  const ast = ts.createSourceFile("page.ts", source, ts.ScriptTarget.Latest, true);
  const found = { title: [], seoTitle: [], seoDescription: [] };
  const visit = (node) => {
    if (ts.isPropertyAssignment(node) && (ts.isStringLiteral(node.initializer) || ts.isNoSubstitutionTemplateLiteral(node.initializer))) {
      const name = node.name.getText(ast).replace(/^['"]|['"]$/g, "");
      if (name in found) found[name].push(node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  if (COPY_FIELDS.some((f) => found[f].length !== 1) || found.title.length < 1) return null;
  return { title: found.title[0], seoTitle: found.seoTitle[0], seoDescription: found.seoDescription[0] };
}

/** 測り方の語。今の seoTitle にあるものは案でも残す (「年間購入数量」が「消費量」に化けるのを止める)。長い語を先に見る */
export const MEASURE_TERMS = Object.freeze(["年間購入数量", "購入数量", "消費支出額", "購入頻度", "購入金額", "支出金額", "消費量", "支出額", "実施率", "人口10万人当たり", "1人当たり"]);
/** 対象範囲の語。今の文面 (title+description) にあるものは案でも残す (県庁所在市の値を都道府県の値と名乗らせない) */
export const SCOPE_TERMS = Object.freeze(["県庁所在市", "二人以上世帯", "総世帯", "単身世帯", "市区町村", "政令指定都市"]);
/** 今の文面に無ければ足してはいけない、理由・因果を約束する語 */
export const PROMISE_TERMS = Object.freeze(["理由", "背景", "原因", "なぜ", "仕組み", "要因", "解説"]);
/** 1 回の実行で同じ型の書き換えを許すページ数。これを超えた型はページに合わせた改善ではないとみなす */
export const MAX_SAME_SKELETON = 2;

function termsIn(text, terms) {
  const hits = [];
  for (const t of terms) if (text.includes(t) && !hits.some((h) => h.includes(t))) hits.push(t);
  return hits;
}

/** 指標名から測り方の語を外した中心の語 (「砂糖消費量」→「砂糖」)。検索語を拾うのに使う */
export function coreTerm(title) {
  let core = String(title);
  for (const t of MEASURE_TERMS) if (core.endsWith(t) && core.length > t.length) { core = core.slice(0, -t.length); break; }
  return core.replace(/の$/, "");
}

/**
 * サイト全体の検索語 (GSC queries.csv の行) から、中心の語を含むものを表示回数順に返す。
 * ページ別の検索語は記録していないので、語の一致で近似する (ラベルにそう書く)。
 */
export function pickQueries(queryRows, copy, limit = 5) {
  const core = coreTerm(copy.title).normalize("NFKC");
  if ([...core].length < 2) return [];
  return (queryRows ?? [])
    .filter((r) => String(r.query).normalize("NFKC").includes(core))
    .map((r) => ({ query: r.query, impressions: Number(r.impressions), clicks: Number(r.clicks), position: Number(r.position) }))
    .filter((r) => Number.isFinite(r.impressions))
    .sort((a, b) => b.impressions - a.impressions || (a.query < b.query ? -1 : 1))
    .slice(0, limit);
}

/**
 * 本番のランキング JSON (/api/ranking/<key>/download?format=json の行) から最新年の 1 位・最下位・倍率を作る。
 * 取れなければ null。値は本番に出ている値そのもの (案に書いてよい事実はこれと今の文面だけ)。
 */
export function buildFacts(rows) {
  const pref = (rows ?? []).filter((r) => r.areaType === "prefecture" && Number.isFinite(Number(r.value)) && Number.isFinite(Number(r.rank)));
  if (!pref.length) return null;
  const latest = pref.map((r) => String(r.yearCode)).sort().at(-1);
  const year = pref.filter((r) => String(r.yearCode) === latest).sort((a, b) => a.rank - b.rank);
  if (year.length < 2) return null;
  const top = year[0];
  const bottom = year.at(-1);
  const ratio = Number(bottom.value) > 0 ? Math.round((Number(top.value) / Number(bottom.value)) * 10) / 10 : null;
  return {
    year: top.yearName,
    unit: top.unit ?? "",
    top: { name: top.areaName, value: Number(top.value), rank: Number(top.rank) },
    bottom: { name: bottom.areaName, value: Number(bottom.value), rank: Number(bottom.rank) },
    ratio,
  };
}

/**
 * 検索語がページの持たない切り口を求めている組を返す (文面の言い換えでは埋められないずれ)。
 * - scope: ページは県庁所在市の値なのに、検索語は「都道府県」「県」を指定している
 * - measure: ページは支出額なのに、検索語は「消費量」を求めている (逆も)
 * quantitySibling は measure のとき、もう一方の測り方のページ (key) があれば入る
 * @param {{url:string, copy:object, queries:object[]}[]} pages
 * @param {(key:string)=>boolean} hasMetric
 */
export function findQueryMismatches(pages, hasMetric) {
  const out = [];
  for (const { url, copy, queries } of pages) {
    const text = `${copy.title} ${copy.seoTitle} ${copy.seoDescription}`;
    const key = url.split("/").at(-1);
    const sum = (re) => queries.filter((q) => re.test(q.query)).reduce((a, q) => a + q.impressions, 0);
    const add = (kind, impressions, sibling = null) => { if (impressions > 0) out.push({ url, kind, impressions, sibling }); };
    if (text.includes("県庁所在市")) add("scope", sum(/都道府県|県別/));
    const other = text.includes("支出") ? { re: /消費量|購入量|購入数量/, from: "expenditure", to: "quantity" } : /消費量|購入数量/.test(text) ? { re: /支出|消費額|購入額|金額/, from: "quantity", to: "expenditure" } : null;
    if (other) {
      const sibling = key.replace(`-${other.from}`, `-${other.to}`);
      add("measure", sum(other.re), sibling !== key && hasMetric(sibling) ? sibling : null);
    }
  }
  return out.sort((a, b) => b.impressions - a.impressions || (a.url < b.url ? -1 : 1));
}

/** NotebookLM に送る質問文。返答の形 (JSON 1 個) と守る規則を文面で固定する。 */
export function buildQuestion(target, copy, { queries = [], facts = null } = {}) {
  const pct = (v) => (v == null ? "不明" : `${(Number(v) * 100).toFixed(2)}%`);
  const lines = [
    "あなたは統計サイト stats47 の検索結果の文面を改善します。次のページの seoTitle と seoDescription の改善案を 1 つ出してください。",
    `ページ: https://stats47.jp${target.url} (指標名: ${copy.title})`,
    `Google 検索の実測 (直近): 表示回数 ${target.gsc.impressions ?? "不明"} / クリック率 ${pct(target.gsc.ctr)} / 平均掲載順位 ${target.gsc.position ?? "不明"}`,
    `現在の seoTitle: ${copy.seoTitle}`,
    `現在の seoDescription: ${copy.seoDescription}`,
  ];
  if (queries.length) {
    lines.push(`「${coreTerm(copy.title)}」を含む実際の検索語 (サイト全体・表示回数の多い順):`);
    for (const q of queries) lines.push(`- 「${q.query}」 表示 ${q.impressions} / クリック ${q.clicks} / 順位 ${q.position.toFixed(1)}`);
    lines.push("検索した人の言葉と今の文面のずれを埋めることを最優先にしてください。");
  }
  if (facts) {
    lines.push(`確認済みの事実 (本番のデータ・${facts.year}): 1位 ${facts.top.name} ${facts.top.value}${facts.unit} / 最下位 (${facts.bottom.rank}位) ${facts.bottom.name} ${facts.bottom.value}${facts.unit}${facts.ratio ? ` / 1位は最下位の ${facts.ratio} 倍` : ""}`);
    if (`${copy.seoTitle} ${copy.seoDescription}`.includes("県庁所在市")) lines.push("注: 地名は都道府県名で記録されているが、値はその都道府県の県庁所在市のもの。");
  }
  lines.push(
    "規則:",
    `- seoTitle は ${LIMITS.seoTitle.min}〜${LIMITS.seoTitle.max} 字、seoDescription は ${LIMITS.seoDescription.min}〜${LIMITS.seoDescription.max} 字。`,
    `- 指標名「${copy.title}」を表す語を seoTitle に残す。測り方の語 (${termsIn(copy.seoTitle, MEASURE_TERMS).join("・") || "なし"}) を別の語に言い換えない。`,
    `- 対象範囲の語 (${termsIn(`${copy.seoTitle} ${copy.seoDescription}`, SCOPE_TERMS).join("・") || "なし"}) は残す。県庁所在市の値を都道府県全体の値のように書かない。`,
    "- 数値・年・地名は、今の文面か上の確認済みの事実にあるものだけを使う。",
    "- 推測の表現や誇張 (「〜のはず」「衝撃」など) を使わない。",
    "- 同じサイトの似たページにも同時に案を出している。年を頭に付ける・語順を入れ替えるだけの、どのページにも当てはまる言い換えは不合格になる。このページの検索語に合わせた変更だけを出す。",
    "- 検索語とのずれが無く直す理由が無いなら、seoTitle と seoDescription を今の文面のまま返す。",
    '返答は次の JSON だけ: {"seoTitle":"...","seoDescription":"...","reason":"なぜクリックされやすくなるか (1 文)"}',
  );
  return lines.join("\n");
}

/** 返答の本文から最初の JSON オブジェクトを取り出す。取れなければ null。 */
export function parseAnswer(answer) {
  if (typeof answer !== "string") return null;
  const start = answer.indexOf("{");
  const end = answer.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const obj = JSON.parse(answer.slice(start, end + 1));
    return obj && typeof obj === "object" ? obj : null;
  } catch {
    return null;
  }
}

const numbersIn = (text) => new Set((String(text).normalize("NFKC").replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map((n) => String(Number(n))));
/** 事実の値として書いてよい数値の表記 (丸め 0〜2 桁・年・倍率) */
function factNumbers(facts) {
  if (!facts) return "";
  const vals = [facts.top.value, facts.bottom.value].flatMap((v) => [v, Math.round(v), Math.round(v * 10) / 10, Math.round(v * 100) / 100]);
  return `${vals.join(" ")} ${facts.top.rank} ${facts.bottom.rank} ${facts.ratio ?? ""} ${facts.year}`;
}
const prefsIn = (text) => new Set(PREF_SHORT.filter((p) => String(text).includes(p)));

/**
 * 案を検査し、通った項目を patch にして返す。
 * @returns {{ok:boolean, reasons:string[], patches:{property:string,oldText:string,newText:string}[]}}
 */
export function validateProposal(proposal, copy, facts = null) {
  const reasons = [];
  const patches = [];
  if (!proposal) return { ok: false, reasons: ["返答から JSON を読めない"], patches };
  const known = `${copy.title} ${copy.seoTitle} ${copy.seoDescription}`;
  const knownNumbers = numbersIn(`${known} ${PREFECTURE_COUNT} ${factNumbers(facts)}`); // 「47都道府県」はサイト共通の事実
  const knownPrefs = prefsIn(`${known} ${facts ? `${facts.top.name} ${facts.bottom.name}` : ""}`);
  for (const field of COPY_FIELDS) {
    const text = proposal[field];
    if (typeof text !== "string") { reasons.push(`${field}: 文字列でない`); continue; }
    const value = text.trim();
    if (value === copy[field]) continue; // 変えない項目はそのまま
    const len = [...value].length;
    const { min, max } = LIMITS[field];
    const local = [];
    if (len < min || len > max) local.push(`${field}: ${len} 字 (許容 ${min}〜${max})`);
    const ng = NG_WORDS.filter((w) => value.includes(w));
    if (ng.length) local.push(`${field}: NG ワード ${ng.join("・")}`);
    const newNumbers = [...numbersIn(value)].filter((n) => !knownNumbers.has(n));
    if (newNumbers.length) local.push(`${field}: 現在の文面に無い数値 ${newNumbers.join("・")}`);
    const newPrefs = [...prefsIn(value)].filter((p) => !knownPrefs.has(p));
    if (newPrefs.length) local.push(`${field}: 現在の文面に無い県名 ${newPrefs.join("・")}`);
    // 現在の seoTitle が指標名を含むなら、案でも落とさない (検索語の取りこぼしを防ぐ)
    if (field === "seoTitle" && copy.seoTitle.includes(copy.title) && !value.includes(copy.title)) local.push(`seoTitle: 指標名「${copy.title}」を落とした`);
    if (local.length) reasons.push(...local);
    else patches.push({ property: field, oldText: copy[field], newText: value });
  }
  // 意味のずれ: 測り方の語 (今の seoTitle) と対象範囲の語 (今の文面全体) を落とした案は捨てる
  const newTitle = String(proposal.seoTitle ?? "");
  const newAll = `${newTitle} ${proposal.seoDescription ?? ""}`;
  for (const t of termsIn(copy.seoTitle, MEASURE_TERMS)) if (!newTitle.includes(t)) reasons.push(`seoTitle: 測り方の語「${t}」を落とした`);
  for (const t of termsIn(`${copy.seoTitle} ${copy.seoDescription}`, SCOPE_TERMS)) if (!newAll.includes(t)) reasons.push(`対象範囲の語「${t}」を落とした`);
  // 今の文面に無い測り方の語を足した案も捨てる (支出額のページを「消費量」で名乗らせない)
  const currentAll = `${copy.title} ${copy.seoTitle} ${copy.seoDescription}`;
  for (const t of termsIn(newAll, MEASURE_TERMS)) if (!currentAll.includes(t)) reasons.push(`測り方の語「${t}」を足した (このページの指標ではない)`);
  // 根拠の無い約束: 今の文面に無い「理由・背景・解説」を足した案は捨てる (本文が答えていないことを検索結果で約束しない。
  // 2026-11-29 のブログ試行で「温泉地でありながら0所となる背景」のような裏付けの無い文が数値の検査を通った)
  for (const t of PROMISE_TERMS) if (newAll.includes(t) && !currentAll.includes(t)) reasons.push(`本文に無いかもしれない約束「${t}」を足した`);
  // 片方でも落ちたら案ごと捨てる (半分だけ当てると title と description の言い分がずれる)
  const ok = patches.length > 0 && reasons.length === 0;
  return { ok, reasons, patches: ok ? patches : [] };
}

/** 指標名を伏せた文面の型 (「【家計調査】{指標}の県庁所在市ランキング」など)。数値も伏せる */
function skeleton(text, copy) {
  let out = String(text).split(copy.title).join("{指標}").split(coreTerm(copy.title)).join("{指標}");
  // 事実の県名・値はページごとに違うので伏せる (型が同じなら同じ言い換え)
  for (const name of [...PREF_NAMES, ...PREF_SHORT]) out = out.split(name).join("{地名}");
  return out.replace(/\d+(?:[.,]\d+)*/g, "{数}");
}

/**
 * 1 回の実行で同じ型の書き換えが MAX_SAME_SKELETON ページを超えたら、その型の案を全部不合格にする (新しい配列を返す)。
 * 兄弟ページに同じ言い換えを配るだけの案は、情報を何も足さないため。そのページの事実を足した案は数えない。
 */
export function rejectTemplateDuplicates(results, maxSame = MAX_SAME_SKELETON) {
  // 確認済みの事実 (そのページの 1 位の県) を足した案は、型が同じでもページごとに違う情報を足しているので対象外
  const addsFact = (r) => {
    const top = r.facts?.top?.name;
    if (!top) return false;
    const short = top === "北海道" ? top : top.replace(/[都府県]$/, "");
    const before = `${r.current.seoTitle} ${r.current.seoDescription}`;
    const after = `${r.proposal.seoTitle} ${r.proposal.seoDescription}`;
    return !before.includes(short) && after.includes(short);
  };
  const keyOf = (r) => `${skeleton(r.proposal.seoTitle, r.current)}\n${skeleton(r.proposal.seoDescription, r.current)}`;
  const count = new Map();
  for (const r of results) if (r.status === "passed" && !addsFact(r)) count.set(keyOf(r), (count.get(keyOf(r)) ?? 0) + 1);
  return results.map((r) => {
    if (r.status !== "passed" || addsFact(r)) return r;
    const n = count.get(keyOf(r));
    if (n <= maxSame) return r;
    return { ...r, status: "rejected", patches: [], reasons: [...(r.reasons ?? []), `同じ型の書き換えが ${n} ページに出た (上限 ${maxSame})`] };
  });
}

/** 検査を通った patch を台帳のソースへ当てる (keyword-review と同じ置換規則)。 */
export function applyProposal(source, patches, url) {
  return applyTextPatches(source, patches, url);
}
