/**
 * 都・道・府を含む全国の集合を「N県」と数えた箇所の判定と置き換え (AI-CONTENT-COUNT-UNIT-01)。
 *
 * 生成プロンプトが「平均を上回る県: N 県」「上位5県の値の合計」と見本を示していたため、
 * 東京都・北海道・大阪府を含む集合を「16県」と書いた解説が公開中の 2,125 件中 1,878 件あった (2026-12-06)。
 * 検査 (audit-ai-content.mjs の pref-count-unit) と置き換え (fix-count-unit.mjs) は、同じ判定を使う。
 *
 * 対象は全国の集合 (上位 N・下位 N・単純平均の上下) だけ。誤検知を避けるため、
 *   - 平均の上下は、件数が全国の集合の件数と一致するときだけ
 *   - 文に地方の語があるときは判定しない (「九州・沖縄の8県」「中部の上位3県」は地方の中の数え方)
 * 置き換えは数え方の字だけを変える (「16県」→「16都県」)。「上回る県は16県」は語が重ならないよう「上回るのは16都県」にする。
 */

const NON_KEN_SUFFIX = /[都道府]$/;
const REGION_WORD_RE = /北海道・東北|東北|関東|中部|北陸|東海|近畿|関西|中国|四国|九州|地方|地域|圏/;
const RANK_RE = /(上位|下位)(\d+)県/g;
const AVERAGE_AFTER_RE = /(上回|下回)([^。、]{0,10}?)(\d+)県/g;
const AVERAGE_BEFORE_RE = /(\d+)県が([^。]{0,25}?)(上回|下回)/g;

/** 集合の数え方 (「都県」「道府県」「県」など)。プロンプトの prefCounter と同じ規則 */
export function prefCounter(list) {
  const present = new Set(list.map((a) => String(a.areaName ?? "").slice(-1)));
  return ["都", "道", "府", "県"].filter((c) => present.has(c)).join("") || "県";
}

function buildSets(areas) {
  const byRank = [...areas].sort((a, b) => a.rank - b.rank);
  const mean = areas.reduce((s, a) => s + a.value, 0) / areas.length;
  return {
    byRank,
    average: { 上回: areas.filter((a) => a.value > mean), 下回: areas.filter((a) => a.value < mean) },
  };
}

const hasNonKen = (list) => list.some((a) => NON_KEN_SUFFIX.test(a.areaName ?? ""));

/** 1 文の中の該当箇所を置き換える。found に元の箇所を積む */
function fixSentence(sentence, sets, found) {
  if (REGION_WORD_RE.test(sentence)) return sentence;
  const total = sets.byRank.length;
  let out = sentence.replace(RANK_RE, (raw, dir, num) => {
    const n = Number(num);
    if (n > total) return raw;
    const list = dir === "上位" ? sets.byRank.slice(0, n) : sets.byRank.slice(-n);
    if (!hasNonKen(list)) return raw;
    found.push(raw);
    return `${dir}${num}${prefCounter(list)}`;
  });
  out = out.replace(AVERAGE_AFTER_RE, (raw, dir, middle, num) => {
    const list = sets.average[dir];
    if (Number(num) !== list.length || !hasNonKen(list)) return raw;
    found.push(raw);
    const c = prefCounter(list);
    // 「上回る県は16県」を「上回る都県は16都県」にすると語が重なるので、「上回るのは16都県」にする
    return `${dir}${middle.replace(/^る県([はが])/, "るの$1")}${num}${c}`;
  });
  out = out.replace(AVERAGE_BEFORE_RE, (raw, num, middle, dir) => {
    const list = sets.average[dir];
    if (Number(num) !== list.length || !hasNonKen(list)) return raw;
    found.push(raw);
    return `${num}${prefCounter(list)}が${middle}${dir}`;
  });
  return out;
}

/**
 * text の該当箇所を置き換える。areas は観測値の { areaName, value, rank } の一覧。
 * @returns {{ text: string, found: string[] }} found は置き換えた元の箇所
 */
export function fixPrefCountUnit(text, areas) {
  const found = [];
  if (!text || !areas?.length) return { text, found };
  const sets = buildSets(areas);
  // 区切り (。と改行) を残したまま文ごとに置き換える
  const parts = text.split(/([。\n])/);
  const fixed = parts.map((p, i) => (i % 2 === 1 ? p : fixSentence(p, sets, found))).join("");
  return { text: fixed, found };
}

/** 検査用: 置き換えずに該当箇所だけを返す */
export function findPrefCountUnitErrors(text, areas) {
  return fixPrefCountUnit(text, areas).found;
}

export const COUNT_UNIT_FIELDS = ["insights", "regionalAnalysis", "faq", "prefectureCommentary"];

/** row の 4 欄を置き換えた新しい row を返す (元の row は変えない) */
export function fixRowPrefCountUnit(row, areas) {
  const found = [];
  const next = { ...row };
  for (const field of COUNT_UNIT_FIELDS) {
    if (typeof row[field] !== "string") continue;
    const r = fixPrefCountUnit(row[field], areas);
    next[field] = r.text;
    found.push(...r.found.map((raw) => ({ field, raw })));
  }
  return { row: next, found };
}
