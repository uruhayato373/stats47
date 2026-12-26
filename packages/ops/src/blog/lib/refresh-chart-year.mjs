import { isPrefectureAreaCode } from "../../../../area/mirror/prefectures.cjs";
import { conversionFactor } from "../../../../data-configs/mirror/unit-semantics.mjs";
/**
 * ブログの図を指標の最新年で取り直すための純粋関数 (refresh-article-data-years.mjs が使う)。
 *
 * 図の data JSON は書いた時点の年のまま固定される (fetch-ranking-data-r2.mjs)。新しい年が R2 に入ったら、
 * 同じ指標の最新年の値で data JSON を作り直す。自動で作り直すのは `kind: "ranking"` の図で、data JSON が
 * fetch-ranking-data-r2.mjs の形 (`data: [{ rank, areaName, pref, value, areaCode }]` かタイルマップの
 * `data: [{ pref, areaName, value }]`) と、2 指標の散布図 (下の planScatterRefresh。今の点が R2 の値と
 * 一致することを確かめてから取り直す)。それ以外の計算値・手書きの図は形がさまざまなので、
 * 理由を付けて手作業に回す (推測で作り直すと値を捏造しうる)。
 *
 * 作り直した data JSON は、行の並び (value 降順・rank 振り直し) と行の項目を fetch-ranking-data-r2.mjs と
 * そろえ、見出し・配色などの表示用の項目はそのまま残す。
 *
 * R2 の単位が図の単位と違うときは図の単位へ換算する。換算できないときは作り直さず失敗にする
 * (数字だけを写すと桁のずれた図になる。2026-12-26 に千円の図へ円の値が入った)。
 */

/** fetch-ranking-data-r2.mjs が行に書く項目。これ以外の項目を持つ行は自動で作り直さない。 */
const RANKING_ROW_FIELDS = new Set(["rank", "areaName", "pref", "value", "areaCode", "unit", "label"]);

const FOUR_DIGIT_YEAR = /^\d{4}$/;

const yearOf = (yearCode) => String(yearCode).slice(0, 4);

/** values.json の partitions のうち最新年のもの。無ければ null。 */
export function latestPartition(values) {
  const parts = (values?.partitions ?? []).filter((p) => Array.isArray(p?.values) && p.values.length > 0);
  if (parts.length === 0) return null;
  return parts.slice().sort((a, b) => yearOf(a.yearCode).localeCompare(yearOf(b.yearCode))).at(-1);
}

function isRankingShaped(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) || !Array.isArray(data.data) || data.data.length === 0) {
    return false;
  }
  return data.data.every(
    (row) =>
      row &&
      typeof row === "object" &&
      typeof row.value === "number" &&
      Object.keys(row).every((key) => RANKING_ROW_FIELDS.has(key)),
  );
}

/**
 * 1 枚の図を取り直すかどうか。
 *
 * @returns {{ status: "refresh" | "current" | "pinned" | "unsupported" | "no-data", reason?: string, fromYear?: string, toYear?: string }}
 */
export function planChartRefresh({ source, data, latestYear }) {
  if (!source || typeof source !== "object") return { status: "unsupported", reason: "source.json が無い" };
  if (typeof source.yearPinnedReason === "string" && source.yearPinnedReason.trim()) {
    return { status: "pinned", reason: source.yearPinnedReason.trim() };
  }
  if (source.kind !== "ranking") return { status: "unsupported", reason: `kind "${source.kind}" は自動で取り直さない` };
  const fromYear = source.year == null ? "" : String(source.year);
  if (!source.rankingKey || !FOUR_DIGIT_YEAR.test(fromYear)) {
    return { status: "unsupported", reason: "rankingKey か 4 桁の year が無い" };
  }
  if (!latestYear) return { status: "no-data", reason: `R2 に ${source.rankingKey} の値が無い` };
  const toYear = yearOf(latestYear);
  if (toYear <= fromYear) return { status: "current", fromYear, toYear };
  if (!isRankingShaped(data)) {
    return { status: "unsupported", reason: "data JSON が fetch-ranking-data-r2.mjs の形ではない", fromYear, toYear };
  }
  return { status: "refresh", fromYear, toYear };
}

const replaceYear = (text, fromYear, toYear) =>
  typeof text === "string" ? text.split(`${fromYear}年`).join(`${toYear}年`) : text;

/** 単位の表記ゆれ (全角・半角、空白) をそろえる。 */
const normalizeUnit = (unit) => String(unit ?? "").normalize("NFKC").replace(/\s/g, "");

/** `from` の値を `to` で表す倍率。表記が同じなら 1、換算できなければ null (1 に丸めない)。 */
const unitFactor = (from, to) => (normalizeUnit(from) === normalizeUnit(to) ? 1 : conversionFactor(from, to));

const partitionUnit = (partition) => partition?.values?.find((v) => v.unit != null)?.unit ?? "";

/** 図の値と R2 の値の比の中央値。突き合わせる県が無ければ null。 */
function observedRatio(data, partition) {
  const byCode = new Map((partition?.values ?? []).map((v) => [String(v.areaCode), v.value]));
  const byName = new Map((partition?.values ?? []).map((v) => [v.areaName, v.value]));
  const ratios = data.data
    .map((row) => {
      const actual = byCode.get(String(row.areaCode)) ?? byName.get(row.areaName);
      return Number.isFinite(actual) && actual !== 0 ? row.value / actual : null;
    })
    .filter((ratio) => ratio != null)
    .sort((a, b) => a - b);
  return ratios.length > 0 ? ratios[Math.floor(ratios.length / 2)] : null;
}

/**
 * 図の単位と R2 の単位を突き合わせて、元の年・新しい年の値に掛ける倍率を返す。
 *
 * 単位の表記から換算できるときはその倍率を使い、図の値が R2 の元の年の値 × 倍率と桁で合うことを確かめる。
 * 表記だけが違う (R2 は空、図は「（人）」など) ときは、両年の R2 の単位が同じで、図の値が R2 の値と
 * ほぼ一致する場合だけ 1 倍にする。それ以外は失敗にする。
 *
 * @returns {{ ok: true, from: number, to: number } | { ok: false, reason: string }}
 */
export function planUnitScale({ data, fromPartition, toPartition }) {
  const chartUnit = data.unit ?? data.data[0]?.unit ?? "";
  const fromUnit = partitionUnit(fromPartition);
  const toUnit = partitionUnit(toPartition);
  const ratio = fromPartition ? observedRatio(data, fromPartition) : null;
  const fail = (why) => ({ ok: false, reason: `単位が合わない: 図「${chartUnit}」/ R2「${fromUnit}」→「${toUnit}」。${why}` });
  const from = unitFactor(fromUnit, chartUnit);
  const to = unitFactor(toUnit, chartUnit);
  if (from != null && to != null) {
    if (ratio != null && (ratio / from < 0.5 || ratio / from > 2)) {
      return fail(`図の値が R2 の値 × ${from} と桁で合わない (比の中央値 ${ratio})`);
    }
    return { ok: true, from, to };
  }
  if (normalizeUnit(fromUnit) === normalizeUnit(toUnit) && ratio != null && Math.abs(ratio - 1) <= 0.02) {
    return { ok: true, from: 1, to: 1 };
  }
  return fail("換算できない");
}

const decimalsOfAll = (numbers) => Math.max(0, ...numbers.map((n) => decimalsOf(n)));

/** 換算した値を、元の図の小数の桁に丸める (換算しないときは R2 の値のまま)。 */
const scaleValue = (value, factor, decimals) => (factor === 1 ? value : Number((value * factor).toFixed(decimals)));

/**
 * 最新年の partition から data JSON を作り直す。行の項目は元の行と同じにする。
 * 見出し・副題の「YYYY年」は新しい年に置き換え、それ以外の年が見出しに残る場合は notes に出す。
 */
export function rebuildChartData(data, partition, { fromYear, toYear, factor = 1 }) {
  const decimals = decimalsOfAll(data.data.map((row) => row.value));
  const fields = Object.keys(data.data[0]);
  const template = data.data[0];
  const sorted = partition.values
    .filter((v) => typeof v.value === "number" && Number.isFinite(v.value))
    .slice()
    .sort((a, b) => b.value - a.value);
  const rows = sorted.map((v) => {
    const full = {
      // 同じ値の県は同じ順位にする (連番にすると、本文が同順位の県を数え落とす)
      rank: sorted.findIndex((other) => other.value === v.value) + 1,
      areaName: v.areaName,
      pref: v.areaName,
      value: scaleValue(v.value, factor, decimals),
      areaCode: v.areaCode,
      unit: template.unit,
      label: template.label,
    };
    return Object.fromEntries(fields.map((field) => [field, full[field]]));
  });
  const next = { ...data, data: rows };
  if ("year" in data) next.year = typeof data.year === "number" ? Number(toYear) : toYear;
  for (const field of ["title", "subtitle"]) {
    if (field in data) next[field] = replaceYear(data[field], fromYear, toYear);
  }
  const notes = [];
  for (const field of ["title", "subtitle"]) {
    // 「2016〜2018年」のような範囲は先頭の年に「年」が付かないので、19xx / 20xx をすべて拾う
    const other = String(next[field] ?? "").match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g)?.filter((y) => y !== toYear) ?? [];
    if (other.length > 0) notes.push(`${field} に別の年 (${[...new Set(other)].join("・")}年) が残る`);
  }
  return { data: next, notes };
}

/**
 * 図を取り直したときの、元の年と新しい年の都道府県別の値と順位の比較 (BLOG-DATA-PRIOR-YEAR-KEEP-01)。
 *
 * 前年までの値は data JSON に残さない。R2 の values.json は全年の partition を持つので、取り直しのたびに
 * そこから作る (元の年の値を別ファイルに写すと、R2 の再取り込み・訂正に追従しない二重管理になる)。
 * 順位は値の降順で、同じ値は同じ順位。両方の年に値のある県だけを返す (値の大きい新しい年の順)。
 *
 * @returns {{ fromYear: string, toYear: string, rows: Array<{ areaCode: string, areaName: string,
 *   value: number, rank: number, previousValue: number, previousRank: number, rankChange: number }> } | null}
 *   rankChange は正なら順位が上がった (数字が小さくなった) 数。どちらかの年が R2 に無ければ null。
 */
export function compareWithYear(values, fromYear, toYear, scale = { from: 1, to: 1 }) {
  const partitions = prefecturePartitions(values);
  const from = partitions.find((p) => p.year === String(fromYear));
  const to = partitions.find((p) => p.year === String(toYear));
  if (!from || !to) return null;
  const ranksOf = (byName) => {
    const sorted = [...byName.values()].map((v) => v.value).sort((a, b) => b - a);
    return (value) => 1 + sorted.findIndex((v) => v === value);
  };
  const rankFrom = ranksOf(from.byName);
  const rankTo = ranksOf(to.byName);
  const rows = [];
  for (const [name, now] of to.byName) {
    const before = from.byName.get(name);
    if (!before) continue;
    const rank = rankTo(now.value);
    const previousRank = rankFrom(before.value);
    rows.push({
      areaCode: now.areaCode,
      areaName: now.areaName,
      value: scaleValue(now.value, scale.to, 6),
      rank,
      previousValue: scaleValue(before.value, scale.from, 6),
      previousRank,
      rankChange: previousRank - rank,
    });
  }
  rows.sort((a, b) => a.rank - b.rank || a.areaCode.localeCompare(b.areaCode));
  return { fromYear: String(fromYear), toYear: String(toYear), rows };
}

/**
 * 取り直した図の年の区切り (年 / 年度) と出典を、指標の定義にそろえる。
 *
 * 年の数字だけを置き換えると、元の図の「年度」や「社会・人口統計体系」がそのまま残る。年を限って別の表から
 * 取る指標 (定義の supplementalSources) は、その年の値が社会・人口統計体系に無い (2026-12-26 に 31 本で発生)。
 *
 * @param {object} data 図の data JSON
 * @param {{yearFormat: string|null, supplements: {years: number[], statsDataId: string|null, name: string|null}[]}|null} definition
 * @param {string|number} year 図の年
 */
export function alignWithDefinition(data, definition, year) {
  if (!definition) return data;
  const next = { ...data };
  const suffix = { fiscal: "年度", calendar: "年" }[definition.yearFormat];
  if (suffix) {
    for (const field of ["title", "subtitle"]) {
      if (typeof next[field] !== "string") continue;
      next[field] = next[field].replace(new RegExp(`(?<!\\d)${year}\\s*年度?`, "g"), `${year}${suffix}`);
    }
  }
  const supplement = definition.supplements.find((entry) => entry.years.includes(Number(year)));
  // 決算カードは e-Stat に載らないので、e-Stat という総称の出典も誤りになる。
  const source = String(next.source ?? "");
  const wrongSource = source.includes("社会・人口統計体系") || (supplement?.name?.includes("決算カード") && source.startsWith("e-Stat"));
  if (
    supplement?.name &&
    !/^00000[12]\d{4}$/.test(supplement.statsDataId ?? "") &&
    !supplement.name.includes("社会・人口統計体系") &&
    wrongSource
  ) {
    next.source = supplement.name;
  }
  return next;
}

/**
 * 本文で図の年を語る箇所を、指標の定義の区切り (年 / 年度) にそろえる。base を渡すと、その図のある節 (## まで) だけを直す。
 * 月日・末・調査や版の名前が続く年と、リンク先・画像のパス・タグの行は触らない。
 */
export function alignBodyYear(markdown, { year, yearFormat, base = null }) {
  const suffix = { fiscal: "年度", calendar: "年" }[yearFormat];
  if (!suffix) return markdown;
  const pattern = new RegExp(`(?<![\\d/_-])${year}年(?:度(?!末)|(?!度))(?!\\s*\\d{1,2}月|末|版|の?国勢調査|の?経済センサス|\\d)`, "g");
  const isTag = (line) => /^\s+- ["']?\d{4}年度?["']?$/.test(line);
  const align = (text) => text.split("\n").map((line) => (isTag(line) ? line : line.replace(pattern, `${year}${suffix}`))).join("\n");
  if (!base) return align(markdown);
  return markdown
    .split(/^(?=## )/m)
    .map((section) => (section.includes(`](data/${base}.svg)`) ? align(section) : section))
    .join("");
}

/** source.json の年を新しい年にし、取り直した元の年を残す。 */
export function rebuildSource(source, { fromYear, toYear }, fetchedAt) {
  return {
    ...source,
    year: typeof source.year === "number" ? Number(toYear) : toYear,
    fetchedAt,
    refreshedFromYear: fromYear,
  };
}

/** 年を作り直す欄。ほかの欄に元の年が残っていれば、作り直せないので手作業に回す。 */
const REBUILT_SOURCE_FIELDS = new Set(["year", "refreshedFromYear", "fetchedAt"]);

/**
 * 取り直したあとの source.json で、元の年の値が残っている欄 (例: `coverage`・`supplementary.tunaCorrelation`)。
 * 補足の集計値は図の data から作れないので自動では直さず、ここで列挙して手作業に出す
 * (2026-10-08 に bonito-catch-prefecture で 2015 年の値が残った。BLOG-REFRESH-STALE-SOURCE-FIELDS-01)。
 */
export function findStaleSourceFields(source, fromYear, skipFields = REBUILT_SOURCE_FIELDS) {
  const year = String(fromYear);
  const pattern = new RegExp(`(?<!\\d)${year}(?!\\d)`);
  const stale = [];
  const walk = (node, at) => {
    if (typeof node === "string" ? pattern.test(node) : typeof node === "number" && String(node) === year) {
      stale.push(at);
      return;
    }
    if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        if (!at && skipFields.has(key)) continue;
        walk(value, at ? `${at}.${key}` : key);
      }
    }
  };
  walk(source, "");
  return stale;
}

/** 本文 (frontmatter を含む) のうち、古い年を書いた行。書き直す箇所の目印にする。 */
export function findYearMentions(markdown, years) {
  const targets = [...new Set(years)].map((year) => `${year}年`);
  if (targets.length === 0) return [];
  return markdown
    .split(/\r?\n/)
    .map((text, i) => ({ line: i + 1, text }))
    .filter(({ text }) => targets.some((target) => text.includes(target)));
}

// ─── 散布図 (2 指標を県で結んだ図) ───────────────────────────────────────────
//
// 散布図は x・y の 2 指標を、それぞれの年の values.json から県で結んだもの。source.json の書き方は kind ごとに違う
// (`scatter` の xKey/yKey、`derived-scatter` の rankingKeys、`calculated` の inputs[]、`ranking-join` の
// x/yRankingKey、`composite` の x/yMetric)。どの書き方でも、軸の指標と今の年を「今の点が R2 のどの指標・年の値と
// 一致するか」で確かめてから取り直す。一致しない図 (計算で作った値・別の指標) は手作業に回す (推測で作り直さない)。
//
// 取り直す年は両軸の最新の共通年。共通年が無いとき、または共通年へそろえると今より古い年へ戻る軸があるときは
// 軸ごとの最新年を使い、両方の年を見出しに出す (BLOG-REFRESH-DERIVED-SCATTER-01)。

/** 散布図として扱う kind。 */
export const SCATTER_SOURCE_KINDS = new Set(["scatter", "correlation", "derived-scatter", "calculated", "ranking-join", "composite"]);

/** 散布図の点に許す項目。これ以外の項目を持つ点の図は自動で作り直さない。 */
const SCATTER_POINT_LABEL_FIELDS = ["label", "pref", "areaName", "name"];
const SCATTER_POINT_FIELDS = new Set([...SCATTER_POINT_LABEL_FIELDS, "code", "areaCode", "x", "y"]);

/** 値が一致したとみなす点の割合。丸めた値の図も通り、別の指標・年は通らない。 */
const AXIS_MATCH_MIN_RATE = 0.95;


const isScatterShaped = (data) =>
  Boolean(data) &&
  typeof data === "object" &&
  !Array.isArray(data) &&
  Array.isArray(data.points) &&
  data.points.length > 0 &&
  data.points.every(
    (p) =>
      p &&
      typeof p === "object" &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y) &&
      SCATTER_POINT_LABEL_FIELDS.some((f) => typeof p[f] === "string" && p[f]) &&
      Object.keys(p).every((k) => SCATTER_POINT_FIELDS.has(k)),
  );

/** 県名の照合キー。図には「東京」のように都府県を落とした名前もあるので落としてそろえる (北海道はそのまま)。 */
// 「東京都」「京都府」の末尾だけを落とす。2 文字の名前は略称なので落とさない (略した「京都」を「京」にしない。
// 2 文字の正式名の都道府県は無い)。北海道は略さない
const prefKey = (name) => {
  const s = String(name);
  return s === "北海道" || s.length < 3 ? s : s.replace(/[都府県]$/u, "");
};

const pointName = (p) => prefKey(SCATTER_POINT_LABEL_FIELDS.map((f) => p[f]).find((v) => typeof v === "string" && v));

/** 軸の表示ラベルとして source.json に書かれることがある、指標ではない語。 */
const NON_METRIC_AXIS_WORDS = new Set(["calculated", "derived", "computed", "manual"]);

/** 1 つの rankingKey として読める文字列か (「a + b」「a|b」のような連結と、calculated 等の語は軸にしない)。 */
const asKey = (value) =>
  typeof value === "string" && /^[a-z0-9][a-z0-9-]*$/.test(value.trim()) && !NON_METRIC_AXIS_WORDS.has(value.trim())
    ? value.trim()
    : null;

/**
 * source.json から x・y の指標の候補を読む。[x, y] の順の候補で、向きは値の照合で確かめる。
 * 同じ指標の 2 つの年を比べる図は `sameKey: true` を返す。
 */
export function scatterAxisKeys(source) {
  if (!source || typeof source !== "object") return null;
  const pairs = [
    // 生成器が全点の照合で決めた軸 (相関の図の kind "correlation" は軸をここにしか持たないことがある)
    [source.axes?.x?.metricKey, source.axes?.y?.metricKey],
    [source.xKey, source.yKey],
    [source.xRankingKey, source.yRankingKey],
    [source.xMetric?.rankingKey, source.yMetric?.rankingKey],
    Array.isArray(source.rankingKeys) && source.rankingKeys.length === 2 ? source.rankingKeys : [],
  ];
  for (const [x, y] of pairs) {
    if (asKey(x) && asKey(y)) return { x: asKey(x), y: asKey(y), sameKey: asKey(x) === asKey(y) };
  }
  if (source.kind === "calculated" && Array.isArray(source.inputs)) {
    const keys = source.inputs.map((input) => asKey(input?.rankingKey)).filter(Boolean);
    const distinct = [...new Set(keys)];
    if (distinct.length === 1 && keys.length === 2) return { x: distinct[0], y: distinct[0], sameKey: true };
    if (distinct.length === 2) return { x: distinct[0], y: distinct[1], sameKey: false };
    // 入力が 3 つ以上なら、`years` に年を書いた 2 指標を軸とみなす (書き手が軸の年をここに書いている)
    const yearKeys = source.years && typeof source.years === "object" ? Object.keys(source.years).filter(asKey) : [];
    if (yearKeys.length === 2) return { x: yearKeys[0], y: yearKeys[1], sameKey: false };
  }
  return null;
}

/** values.json の都道府県の値を { 県名 → 値 } にした partition の一覧 (年の古い順)。 */
export function prefecturePartitions(values) {
  return (values?.partitions ?? [])
    .map((p) => ({
      year: yearOf(p.yearCode),
      byName: new Map(
        (p.values ?? [])
          .filter((v) => isPrefectureAreaCode(String(v.areaCode)) && Number.isFinite(v.value))
          .map((v) => [prefKey(v.areaName), { value: v.value, unit: v.unit, areaCode: String(v.areaCode), areaName: v.areaName }]),
      ),
    }))
    .filter((p) => FOUR_DIGIT_YEAR.test(p.year) && p.byName.size > 0)
    .sort((a, b) => a.year.localeCompare(b.year));
}

const decimalsOf = (n) => {
  const s = String(n);
  if (/e/i.test(s)) return 0;
  return s.includes(".") ? s.split(".")[1].length : 0;
};

/** 図の値 shown が R2 の値 actual と同じか。図は R2 の値を丸めて描くことがあるので、図の値の桁で丸めて比べる。 */
const sameValue = (shown, actual) => Number(actual.toFixed(decimalsOf(shown))) === shown;

function axisMatchRate(points, axis, partition) {
  let hit = 0;
  for (const p of points) {
    const v = partition.byName.get(pointName(p));
    if (v && sameValue(p[axis], v.value)) hit++;
  }
  return hit / points.length;
}

/** 点の軸が一致する年 (一致率の最も高い年。同率なら新しい年)。一致しなければ null。 */
function matchAxisYear(points, axis, partitions) {
  let best = null;
  for (const partition of partitions) {
    const rate = axisMatchRate(points, axis, partition);
    if (rate >= AXIS_MATCH_MIN_RATE && (!best || rate >= best.rate)) best = { year: partition.year, rate };
  }
  return best;
}

/** 両軸の取り直し先の年。共通年があればその最新、無ければ軸ごとの最新年。 */
export function targetScatterYears(xPartitions, yPartitions) {
  const yYears = new Set(yPartitions.map((p) => p.year));
  const common = xPartitions.map((p) => p.year).filter((y) => yYears.has(y));
  if (common.length > 0) return { x: common.at(-1), y: common.at(-1), common: true };
  return { x: xPartitions.at(-1)?.year ?? null, y: yPartitions.at(-1)?.year ?? null, common: false };
}

/**
 * 散布図を取り直すかどうか。`valuesByKey` は rankingKey → values.json (R2 に無ければ null か未設定)。
 *
 * @returns {{ status: "refresh" | "current" | "pinned" | "unsupported" | "no-data", reason?: string,
 *   fromYear?: string, toYear?: string, axes?: { x: { key: string, fromYear: string, toYear: string }, y: { key: string, fromYear: string, toYear: string } } }}
 */
export function planScatterRefresh({ source, data, valuesByKey }) {
  if (!source || typeof source !== "object") return { status: "unsupported", reason: "source.json が無い" };
  if (typeof source.yearPinnedReason === "string" && source.yearPinnedReason.trim()) {
    return { status: "pinned", reason: source.yearPinnedReason.trim() };
  }
  if (!SCATTER_SOURCE_KINDS.has(source.kind)) return { status: "unsupported", reason: `kind "${source.kind}" は散布図ではない` };
  const keys = scatterAxisKeys(source);
  if (!keys) return { status: "unsupported", reason: "source.json から x・y の指標を特定できない" };
  if (keys.sameKey) {
    return {
      status: "unsupported",
      reason: "同じ指標の 2 つの年を比べる図は、比べる年の選び方が本文の主題なので自動で取り直さない (yearPinnedReason を書くか手作業)",
    };
  }
  if (!isScatterShaped(data)) return { status: "unsupported", reason: "data JSON が散布図の形 (points: [{label, x, y}]) ではない" };
  const xParts = prefecturePartitions(valuesByKey?.[keys.x]);
  const yParts = prefecturePartitions(valuesByKey?.[keys.y]);
  const missing = [
    [keys.x, xParts],
    [keys.y, yParts],
  ].flatMap(([key, parts]) => (parts.length === 0 ? [key] : []));
  if (missing.length > 0) return { status: "no-data", reason: `R2 に ${missing.join("・")} の値が無い` };

  // どちらの指標が x か、今の図がどの年かを、点の値と R2 の値の一致で確かめる
  const orient = (xKey, yKey, xp, yp) => {
    const x = matchAxisYear(data.points, "x", xp);
    const y = matchAxisYear(data.points, "y", yp);
    return x && y ? { x: { key: xKey, fromYear: x.year, parts: xp }, y: { key: yKey, fromYear: y.year, parts: yp } } : null;
  };
  const oriented = orient(keys.x, keys.y, xParts, yParts) ?? orient(keys.y, keys.x, yParts, xParts);
  if (!oriented) {
    return { status: "unsupported", reason: `点の値が ${keys.x}・${keys.y} のどの年の値とも一致しない (計算で作った軸か、別の指標)` };
  }
  // 共通年へそろえると今より古い年へ戻る軸があるなら、そろえずに軸ごとの最新年を使う
  // (取り直しで図を古くしない。両軸の年は見出しに出す)
  let target = targetScatterYears(oriented.x.parts, oriented.y.parts);
  let reason;
  if (target.x < oriented.x.fromYear || target.y < oriented.y.fromYear) {
    reason = `両軸の共通の最新年 ${target.x} 年へそろえると今より古い年に戻るので、軸ごとの最新年を使う`;
    target = { x: oriented.x.parts.at(-1).year, y: oriented.y.parts.at(-1).year, common: false };
  }
  const axes = {
    x: { key: oriented.x.key, fromYear: oriented.x.fromYear, toYear: target.x },
    y: { key: oriented.y.key, fromYear: oriented.y.fromYear, toYear: target.y },
  };
  // 元の図の値は元の年の R2 の値と一致している (matchAxisYear) ので、図の単位は元の年の R2 の単位
  for (const [name, axis] of [["x", oriented.x], ["y", oriented.y]]) {
    const unitOf = (year) => [...(axis.parts.find((p) => p.year === year)?.byName.values() ?? [])][0]?.unit ?? "";
    const factor = unitFactor(unitOf(axes[name].toYear), unitOf(axes[name].fromYear));
    if (factor == null) {
      return {
        status: "unit-mismatch",
        reason: `${name} 軸の単位が合わない: ${unitOf(axes[name].fromYear)} → ${unitOf(axes[name].toYear)} は換算できない`,
      };
    }
    if (factor !== 1) axes[name].factor = factor;
  }
  const label = (a, b) => (a === b ? a : `x:${a}/y:${b}`);
  const fromYear = label(axes.x.fromYear, axes.y.fromYear);
  const toYear = label(axes.x.toYear, axes.y.toYear);
  const status = axes.x.fromYear === axes.x.toYear && axes.y.fromYear === axes.y.toYear ? "current" : "refresh";
  return { status, ...(reason ? { reason } : {}), fromYear, toYear, axes };
}

/** Pearson の相関係数。点が 3 未満か、どちらかの軸の分散が 0 なら null。 */
export function pearsonR(points) {
  const n = points.length;
  if (n < 3) return null;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const p of points) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
  }
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : null;
}

/** 「YYYY年」を 年 → 新しい年 の対応で 1 回で置き換える (2022→2023・2023→2024 の連鎖置換を起こさない)。 */
const replaceYears = (text, map) =>
  typeof text === "string" ? text.replace(/(?<!\d)((?:19|20)\d{2})年/g, (m, y) => (map.has(y) ? `${map.get(y)}年` : m)) : text;

/**
 * 取り直し先の年の値で散布図の点を作り直す。点の項目は元の点と同じにし、値は元の図の桁に丸める。
 * 両方の年に値がそろう県だけを描き、欠けた県は `excluded` に返す。
 */
export function rebuildScatterData(data, plan, valuesByKey) {
  const { x, y } = plan.axes;
  const xPart = prefecturePartitions(valuesByKey[x.key]).find((p) => p.year === x.toYear);
  const yPart = prefecturePartitions(valuesByKey[y.key]).find((p) => p.year === y.toYear);
  const template = data.points[0];
  const fields = Object.keys(template);
  const xDecimals = Math.max(...data.points.map((p) => decimalsOf(p.x)));
  const yDecimals = Math.max(...data.points.map((p) => decimalsOf(p.y)));
  const templateCode = template.code ?? template.areaCode;
  const codeWidth = typeof templateCode === "string" ? templateCode.length : 5;
  const codeOf = (name) => (xPart.byName.get(name) ?? yPart.byName.get(name)).areaCode;
  const names = [...new Set([...xPart.byName.keys(), ...yPart.byName.keys()])].sort((a, b) => codeOf(a).localeCompare(codeOf(b)));
  // 元の図が「東京」のような短い名前なら短い名前で、「東京都」なら正式名で書く
  const rawName = (p) => SCATTER_POINT_LABEL_FIELDS.map((f) => p[f]).find((v) => typeof v === "string" && v);
  const sampleName = data.points.map(rawName).find((n) => n !== "北海道");
  const useShortName = sampleName !== undefined && prefKey(sampleName) === sampleName;
  const points = [];
  const excluded = [];
  for (const key of names) {
    const xv = xPart.byName.get(key);
    const yv = yPart.byName.get(key);
    const name = useShortName ? key : (xv ?? yv).areaName;
    if (!xv || !yv) {
      excluded.push((xv ?? yv).areaName);
      continue;
    }
    const code = xv.areaCode.slice(0, codeWidth);
    const full = {
      label: name,
      pref: name,
      areaName: name,
      name,
      code,
      areaCode: code,
      x: Number((xv.value * (x.factor ?? 1)).toFixed(xDecimals)),
      y: Number((yv.value * (y.factor ?? 1)).toFixed(yDecimals)),
    };
    points.push(Object.fromEntries(fields.map((f) => [f, full[f]])));
  }
  const next = { ...data, points };
  // x と y の元の年が同じで行き先が分かれる場合は、見出しの年をどちらへ置き換えるか決められないので触らない
  if (!(x.fromYear === y.fromYear && x.toYear !== y.toYear)) {
    const yearMap = new Map([
      [x.fromYear, x.toYear],
      [y.fromYear, y.toYear],
    ]);
    for (const field of ["title", "subtitle"]) if (field in data) next[field] = replaceYears(data[field], yearMap);
  }
  if ("xLabel" in data) next.xLabel = replaceYears(data.xLabel, new Map([[x.fromYear, x.toYear]]));
  if ("yLabel" in data) next.yLabel = replaceYears(data.yLabel, new Map([[y.fromYear, y.toYear]]));
  if ("expectedPointCount" in data) next.expectedPointCount = points.length;

  const notes = [];
  const newYears = new Set([x.toYear, y.toYear]);
  for (const field of ["title", "subtitle", "xLabel", "yLabel"]) {
    const other = String(next[field] ?? "").match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g)?.filter((yr) => !newYears.has(yr)) ?? [];
    if (other.length > 0) notes.push(`${field} に別の年 (${[...new Set(other)].join("・")}年) が残る`);
  }
  // どちらの年の図かを見出しから読めるようにする (見出しに取り直した年が無ければ知らせる)
  const heading = `${next.title ?? ""} ${next.subtitle ?? ""}`;
  const missingYears = [...newYears].filter((yr) => !heading.includes(`${yr}年`));
  if (missingYears.length > 0) notes.push(`見出しに ${missingYears.join("・")}年 が無い (軸の年を見出しに書く)`);
  if (excluded.length > 0) notes.push(`${excluded.join("・")} は取り直した年に x・y のどちらかの値が無いので描かない`);
  return { data: next, notes, excluded, pearsonR: pearsonR(points) };
}

/** 散布図の取り直しで作り直す source.json の欄 (ここに古い年が残っても手作業に出さない)。 */
export const REBUILT_SCATTER_SOURCE_FIELDS = new Set([
  ...REBUILT_SOURCE_FIELDS,
  "years",
  "pearsonR",
  "pointCount",
  "excludedAreas",
  "exclusionReason",
  "expectedPointCount",
]);

/**
 * 散布図の source.json の年・相関係数・除外県を作り直す。元の年は refreshedFromYear に残す。
 * 計算式 (formula) などの文章は作り直さない (古い年の残りは findStaleSourceFields で手作業に出す)。
 */
export function rebuildScatterSource(source, plan, { excluded, pearsonR: r, pointCount }, fetchedAt) {
  const { x, y } = plan.axes;
  const next = { ...source, year: plan.toYear };
  if (source.axes && typeof source.axes === "object") {
    // 読む側は axes の年だけを見るので、ここに古い年を残さない (「2023年度」の「年度」は保つ)
    const moved = (axis) => {
      const plan = [x, y].find((a) => a.key === axis?.metricKey);
      return plan ? { ...axis, year: String(axis.year ?? `${plan.fromYear}年`).replace(/\d{4}/, plan.toYear) } : axis;
    };
    next.axes = { ...source.axes, x: moved(source.axes.x), y: moved(source.axes.y) };
  }
  if (source.years && typeof source.years === "object") {
    next.years = { ...source.years, [x.key]: x.toYear, [y.key]: y.toYear };
  }
  if (Array.isArray(source.inputs)) {
    next.inputs = source.inputs.map((input) => {
      if (input?.rankingKey === x.key && String(input.year) === x.fromYear) return { ...input, year: x.toYear };
      if (input?.rankingKey === y.key && String(input.year) === y.fromYear) return { ...input, year: y.toYear };
      return input;
    });
  }
  next.pearsonR = r;
  next.pointCount = pointCount;
  if (excluded.length > 0) {
    next.excludedAreas = excluded;
    next.exclusionReason = `取り直した年 (x ${x.toYear}年・y ${y.toYear}年) に x・y のどちらかの値が無い都道府県のため。`;
    next.expectedPointCount = pointCount;
  } else {
    delete next.excludedAreas;
    delete next.exclusionReason;
    if ("expectedPointCount" in next) next.expectedPointCount = pointCount;
  }
  next.fetchedAt = fetchedAt;
  next.refreshedFromYear = plan.fromYear;
  return next;
}
