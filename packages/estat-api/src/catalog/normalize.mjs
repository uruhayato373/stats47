// e-Stat カタログの純粋関数群 (getStatsList / getMetaInfo 生レスポンス → 索引行)。
// ネットワーク・fs に触れない。テスト: packages/ops/src/estat/__tests__/estat-catalog.test.mjs
import { extractYearCode } from "../stats-data/utils/extract-year-code.ts";
import { NATIONAL_AREA_CODE, PREFECTURES, PREF_AREA_CODES } from "../../../area/mirror/prefectures.cjs";

/** 都道府県 5 桁コード (01000〜47000)。estat-api.md の地域コード規約に準拠 */
export const PREFECTURE_CODES = [...PREF_AREA_CODES];
const PREFECTURE_CODE_SET = new Set(PREFECTURE_CODES);

/** 都道府県一致とみなす下限 (欠測県が数県あっても都道府県軸と判定する) */
const PREF_MATCH_THRESHOLD = 40;
/** 候補とみなす証拠の下限 (県コードか県名が数県でも見える軸は「確認済み」ではなく候補に留める) */
const REGION_EVIDENCE_MIN = 10;

const PREF_NAME_BY_CODE = new Map(PREFECTURES.map((p) => [p.prefCode, p.prefName]));
const PREF_NAME_LIST = PREFECTURES.map((p) => p.prefName);
/** 「青森」のように都府県を省いた名前 (北海道はそのまま) */
const PREF_SHORT_NAMES = new Set(PREF_NAME_LIST.map((n) => n.replace(/[都府県]$/, "")));

/** 地域を表す軸名 (地域・都道府県・市区町村・居住地・移動前後など)。産業・品目などは含まない */
const REGION_AXIS_NAME = /地域|都道府県|県|市区町村|市町村|地方|居住|常住|現住|住所|所在|従業|通学|勤務|移動前|移動後|area/i;

export function pickString(node) {
  if (typeof node === "string") return node;
  if (node && typeof node === "object" && "$" in node) return String(node.$);
  return null;
}

export function pickCode(node) {
  if (node && typeof node === "object" && "@code" in node) return String(node["@code"]);
  return null;
}

export function asArray(x) {
  if (x === undefined || x === null) return [];
  return Array.isArray(x) ? x : [x];
}

/**
 * e-Stat の COLLECT_AREA は API 仕様上 "1"/"2"/"3" だが、実測 (2026-09-16 初回run) では
 * getStatsList が日本語ラベル ("全国"/"都道府県"/"市区町村") を返す。
 * "該当なし" は "0" にする。e-Stat DB の約 85% (2026-11-02 実測 238,822 行中 203,348 行) がこれで、
 * 家計調査は 126 表すべてが該当なし (都市別の値を持つ表も含む)。collectArea=1/2/3 の一覧には出てこない。
 * それ以外の読めない値は null を返し、呼び出し側の fallbackCollectArea に委ねる。
 */
const COLLECT_AREA_LABELS = { 該当なし: "0", 全国: "1", 都道府県: "2", 市区町村: "3" };
export function normalizeCollectArea(value) {
  if (value == null) return null;
  const s = String(value);
  if (COLLECT_AREA_LABELS[s]) return COLLECT_AREA_LABELS[s];
  if (/^[0123]$/.test(s)) return s;
  return null;
}

/**
 * getStatsList の TABLE_INF 項目、または getMetaInfo の METADATA_INF.TABLE_INF を
 * 共通の表行に正規化する (両者はフィールド名が一致するため 1 関数で扱える)。
 */
export function normalizeTableRow(raw, fallbackCollectArea = null) {
  return {
    statsDataId: String(raw["@id"]),
    statCode: pickCode(raw.STAT_NAME),
    statName: pickString(raw.STAT_NAME) ?? "",
    title: pickString(raw.TITLE) ?? pickString(raw.STATISTICS_NAME) ?? "",
    govOrg: pickString(raw.GOV_ORG),
    cycle: pickString(raw.CYCLE) ?? raw.CYCLE ?? null,
    surveyDate: raw.SURVEY_DATE != null ? String(raw.SURVEY_DATE) : null,
    openDate: raw.OPEN_DATE ?? null,
    updatedDate: raw.UPDATED_DATE ?? null,
    collectArea: normalizeCollectArea(raw.COLLECT_AREA) ?? fallbackCollectArea ?? null,
    mainCategory: raw.MAIN_CATEGORY
      ? { code: raw.MAIN_CATEGORY["@no"] ?? null, name: pickString(raw.MAIN_CATEGORY) }
      : null,
    subCategory: raw.SUB_CATEGORY
      ? { code: raw.SUB_CATEGORY["@no"] ?? null, name: pickString(raw.SUB_CATEGORY) }
      : null,
  };
}

/**
 * getStatsList の生の行を表 (statsDataId) ごとにまとめる。
 * 1 つの表が複数の集計地域区分を持つと、区分ごとに別の行として返る (2026-11-02 実測: 国勢調査は 6,237 表中
 * 1,282 表が「全国+都道府県+市区町村」など。全表では 238,822 行 = 227,205 表)。
 * `collectAreas` に全区分を昇順で持ち、`collectArea` には最も細かい区分 (数字の大きいもの) を入れる。
 * @returns {Map<string, object>} key=statsDataId
 */
export function normalizeListRows(rawRows) {
  const byId = new Map();
  for (const raw of rawRows) {
    const row = normalizeTableRow(raw);
    const existing = byId.get(row.statsDataId);
    const areas = new Set([...(existing?.collectAreas ?? []), row.collectArea].filter((a) => a != null));
    const collectAreas = [...areas].sort();
    byId.set(row.statsDataId, { ...(existing ?? row), collectArea: collectAreas.at(-1) ?? null, collectAreas });
  }
  return byId;
}

/** @name の末尾から年次/年度/月次を推定する (e-Stat の time コードは体系が表ごとに異なるため名称で判定) */
export function classifyTimeKind(name) {
  if (!name) return "other";
  if (/年度$/.test(name)) return "fiscal-year";
  if (/年$/.test(name)) return "calendar-year";
  if (/月$/.test(name)) return "month";
  return "other";
}

function classObjs(metaInfoResponse) {
  const metadataInf = metaInfoResponse?.GET_META_INFO?.METADATA_INF ?? metaInfoResponse;
  return asArray(metadataInf?.CLASS_INF?.CLASS_OBJ);
}

function normalizePrefName(name) {
  if (name == null) return "";
  return String(name).normalize("NFKC").replace(/\s+/g, "").replace(/^\d+[_\-:：.]*/, "");
}

/** 1 軸の地域らしさを、コード・名称・コードと名称の組・重複・複合の疑いで測る */
function measureAxis(co) {
  const values = asArray(co.CLASS);
  const matchedCodes = new Set();
  const pairedCodes = new Set();
  const embeddedCodes = new Set();
  const embeddedNames = new Set();
  const shortNames = new Set();
  const seen = new Set();
  const duplicated = new Set();
  let hasNational = false;
  for (const v of values) {
    const code = v["@code"] != null ? String(v["@code"]) : null;
    const name = normalizePrefName(v["@name"]);
    if (code === NATIONAL_AREA_CODE) hasNational = true;
    if (code && PREFECTURE_CODE_SET.has(code)) {
      matchedCodes.add(code);
      if (seen.has(code)) duplicated.add(code);
      seen.add(code);
      if (PREF_NAME_BY_CODE.get(code) === name) pairedCodes.add(code);
    } else {
      // 複合軸 (県コード・県名が分類のコードや名称の一部に入る) の疑い。完全一致の行は数えない
      if (code) for (const pc of PREF_AREA_CODES) if (code.includes(pc)) embeddedCodes.add(pc);
      if (name) for (const pn of PREF_NAME_LIST) if (name.includes(pn)) embeddedNames.add(pn);
      if (PREF_SHORT_NAMES.has(name)) shortNames.add(name);
    }
  }
  const id = co["@id"];
  const axisName = co["@name"] ?? null;
  return {
    id,
    name: axisName,
    count: values.length,
    regionLikeName: id === "area" || REGION_AXIS_NAME.test(String(axisName ?? "")),
    codeMatch: matchedCodes.size,
    pairMatch: pairedCodes.size,
    duplicateCodes: duplicated.size,
    embeddedMatch: Math.max(embeddedCodes.size, embeddedNames.size),
    shortNameMatch: shortNames.size,
    hasNational,
  };
}

/**
 * 軸ごとの判定。status は confirmed (47 県の比較軸と確かめた) / candidate (地域軸の可能性。要確認) / none。
 * 確認済みの条件: 県コード 40 以上かつ「コード→正式な県名」の組も 40 以上一致・県コードの重複なし・地域を表す軸名。
 */
function judgeAxis(m) {
  const reasons = [];
  // 独自のコードに「青森」のような短い県名を付けた軸。県コードへの読み替えが要るので候補に留める (例: 0004025792)
  if (m.shortNameMatch >= PREF_MATCH_THRESHOLD) {
    return { status: "candidate", reasons: ["candidate:short-prefecture-names"] };
  }
  const codeStrong = m.codeMatch >= PREF_MATCH_THRESHOLD;
  const pairStrong = m.pairMatch >= PREF_MATCH_THRESHOLD;
  const composite = !codeStrong && !pairStrong && m.embeddedMatch >= REGION_EVIDENCE_MIN;
  const evidence = m.codeMatch >= REGION_EVIDENCE_MIN || m.pairMatch >= REGION_EVIDENCE_MIN || composite;
  if (!evidence) return { status: "none", reasons };
  // 地域を表さない軸名で、県名の組がほぼ無い = 産業・品目コード等との偶然の一致 (例: 01000 は全産業)
  if (!m.regionLikeName && m.pairMatch < REGION_EVIDENCE_MIN && !composite) {
    return { status: "none", reasons: codeStrong ? ["rejected:code-collision-non-region-axis"] : [] };
  }
  if (codeStrong && pairStrong && m.regionLikeName && m.duplicateCodes === 0) {
    return { status: "confirmed", reasons: ["confirmed:code-name-pairs"] };
  }
  if (codeStrong && !pairStrong) reasons.push("candidate:name-mismatch");
  if (!codeStrong && pairStrong) reasons.push("candidate:code-mismatch");
  if (m.duplicateCodes > 0) reasons.push("candidate:duplicate-codes");
  if (!m.regionLikeName) reasons.push("candidate:axis-name-not-region");
  if (composite) reasons.push("candidate:composite-axis-suspect");
  if (reasons.length === 0) reasons.push("candidate:partial-prefectures");
  return { status: "candidate", reasons };
}

function judgeRegionAxes(objs) {
  const axes = [];
  for (const co of objs) {
    if (co["@id"] === "tab" || co["@id"] === "time") continue;
    const m = measureAxis(co);
    const verdict = judgeAxis(m);
    if (verdict.status === "none" && verdict.reasons.length === 0) continue;
    axes.push({
      id: m.id,
      name: m.name,
      status: verdict.status,
      reasons: verdict.reasons,
      codeMatch: m.codeMatch,
      pairMatch: m.pairMatch,
      duplicateCodes: m.duplicateCodes,
      embeddedMatch: m.embeddedMatch,
      hasNational: m.hasNational,
      count: m.count,
    });
  }
  const live = axes.filter((a) => a.status !== "none");
  const best = [...live].sort((a, b) => b.pairMatch - a.pairMatch || b.codeMatch - a.codeMatch)[0] ?? null;
  const reasons = axes.flatMap((a) => a.reasons.map((r) => `${a.id}:${r}`));
  if (live.length === 0) return { status: "none", reasons: reasons.length ? reasons : ["none:no-region-axis"], axes, axisId: null, axisCount: 0 };
  // 軸が 1 つだけで確認済みのときだけ確認済み。地域軸が複数ある表 (移動前・移動後など) は軸の意味を人が確かめるまで候補
  if (live.length === 1 && live[0].status === "confirmed") {
    return { status: "confirmed", reasons, axes, axisId: live[0].id, axisCount: live[0].count };
  }
  if (live.length > 1) reasons.push("candidate:multiple-region-axes");
  return { status: "candidate", reasons, axes, axisId: best.id, axisCount: best.count };
}

/**
 * 1 テーブルの次元構造を要約する。
 * - dims: 全軸の {id,name,count,unit}
 * - years/timeKind: time 軸 (無ければ最有力候補) から抽出
 * - prefDim/has47Pref/areaKind/areaCount: 全軸を走査し都道府県軸を特定
 *   (area 以外の catNN に都道府県が入る表があるため、id="area" 固定にしない)
 *   has47Pref は「47 都道府県の比較軸と確かめた」ときだけ真 (県コード 40 以上 + コードと正式な県名の組 40 以上 +
 *   県コードの重複なし + 地域を表す軸名 + 地域軸が 1 つだけ)。地域軸の可能性だけなら hasRegionCandidate が真で
 *   has47Pref は偽。regionStatus (confirmed/candidate/none)・regionReasons・regionAxes に判定の理由を残す。
 */
export function summarizeMeta(metaInfoResponse) {
  const metadataInf = metaInfoResponse?.GET_META_INFO?.METADATA_INF ?? metaInfoResponse;
  const objs = classObjs(metaInfoResponse);

  const dims = objs.map((co) => {
    const values = asArray(co.CLASS);
    const unit = values.map((v) => v["@unit"]).find((u) => u != null) ?? null;
    return { id: co["@id"], name: co["@name"] ?? null, count: values.length, unit };
  });

  // time 軸
  let years = [];
  let timeKind = "other";
  const timeObj = objs.find((co) => co["@id"] === "time") ?? null;
  if (timeObj) {
    const values = asArray(timeObj.CLASS);
    const yearSet = new Set();
    const kindCounts = {};
    for (const v of values) {
      const code = v["@code"] != null ? String(v["@code"]) : null;
      if (code) yearSet.add(extractYearCode(code));
      const kind = classifyTimeKind(v["@name"]);
      kindCounts[kind] = (kindCounts[kind] ?? 0) + 1;
    }
    years = [...yearSet].filter(Boolean).sort();
    timeKind = Object.entries(kindCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "other";
  }

  // 地域軸の判定 (area 軸に限らず全軸を走査。コードの一致だけでは確認済みにしない)
  const region = judgeRegionAxes(objs);
  const has47Pref = region.status === "confirmed";
  let prefDim = region.axisId;
  let areaKind = "unknown";
  let areaCount = region.axisCount;
  if (has47Pref) {
    areaKind = "prefecture";
  } else {
    // 市区町村の表の区分は従来どおり area 軸のコードで決める。県の候補 (複合軸・一部の県・複数の地域軸) が
    // 見つかっても、市区町村の表を県の候補に書き換えない (市区町村の表の品目名や地域名に県名が入るだけで
    // 候補になるため。実物のメタ 222 表で確認 2026-12-18)。
    const areaObj = objs.find((co) => co["@id"] === "area");
    const values = areaObj ? asArray(areaObj.CLASS) : [];
    const codes = values.map((v) => (v["@code"] != null ? String(v["@code"]) : null)).filter(Boolean);
    const municipalityLike = codes.some((c) => /^\d{5}$/.test(c) && c !== NATIONAL_AREA_CODE && !PREFECTURE_CODE_SET.has(c));
    // 県の軸が単独では確認できているのに、地域軸が複数あるために確認済みにしなかった表 (移動前と移動後など) は、
    // 市区町村の表に数えず県の候補に残す
    const pairConfirmed = region.axes.some((axis) => axis.status === "confirmed");
    if (municipalityLike && !pairConfirmed) {
      areaKind = "municipality";
      areaCount = values.length;
      prefDim = areaObj["@id"] ?? null;
    } else if (region.status === "candidate") {
      areaKind = "prefecture-candidate";
    } else if (codes.length > 0) {
      areaKind = "national";
      areaCount = values.length;
      prefDim = areaObj["@id"] ?? null;
    } else {
      prefDim = areaObj ? (areaObj["@id"] ?? null) : null;
      areaCount = 0;
    }
  }

  return {
    tableRow: normalizeTableRow(metadataInf.TABLE_INF, metadataInf.TABLE_INF?.COLLECT_AREA ?? null),
    sourceUpdatedDate: metadataInf.TABLE_INF?.UPDATED_DATE ?? null,
    dims,
    years,
    timeKind,
    prefDim,
    has47Pref,
    hasRegionCandidate: region.status !== "none",
    regionStatus: region.status,
    regionReasons: region.reasons,
    regionAxes: region.axes,
    areaKind,
    areaCount,
  };
}

/**
 * 分類行 (tab/cat01..catN) を抽出する。area/time は表行の要約に持つため除外する。
 */
export function classRows(metaInfoResponse, statsDataId) {
  const objs = classObjs(metaInfoResponse);
  const rows = [];
  for (const co of objs) {
    if (co["@id"] === "area" || co["@id"] === "time") continue;
    for (const v of asArray(co.CLASS)) {
      rows.push({
        statsDataId,
        dim: co["@id"],
        code: v["@code"] != null ? String(v["@code"]) : null,
        name: v["@name"] ?? null,
        unit: v["@unit"] ?? null,
        level: v["@level"] ?? null,
        parentCode: v["@parentCode"] ?? null,
      });
    }
  }
  return rows;
}
