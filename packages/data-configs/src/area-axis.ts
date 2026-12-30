/**
 * 都道府県が area 軸ではなく **cat 軸**に入っている表の写像 (純粋関数)。
 *
 * ## なぜ要るか
 *
 * e-Stat には都道府県を `@area` ではなく分類軸に持つ表がある。
 *   - 患者調査 (0004026104 系): cat03 に `1=全国 2=北海道 … 48=沖縄` の連番
 *   - 畜産統計 (0004047181): cat01 に `1013=都道府県_北海道 …` の任意コード
 *
 * `@area` を読む通常経路ではこれらが構造的に 0 行になる。2026-07-29 に 6 metric が
 * 「cdCat01 の誤座標」と誤診されていた真因がこれ (座標は正しく、軸の形が違った)。
 *
 * ## 写像は必ず**名前で検証**する
 *
 * 連番 (`seq-pref`) は写像そのものは決定的だが、**コードの並びが本当に県コード順か**は
 * 保証されない。誤ればデータが県ごとまるごと入れ替わり、しかも 47 行そろうので
 * 形状ゲートを通ってしまう (最悪の壊れ方)。そこで連番でも必ず CLASS 名と突き合わせ、
 * 1 件でも食い違えば **fail** する。
 */

import {
  INLAND_PREFECTURE_CODES,
  fetchPrefectures,
  isPrefectureAreaCode,
  prefectureNameOf,
  prefectureShortName,
  to5DigitPrefCode,
  to2DigitPrefCode,
} from "@stats47/area";
import type { CompoundNameField } from "./types";

/**
 * 都道府県コード (5 桁) と正準名。`@stats47/area` の prefectures.json から導出する (独自の表を持たない)。
 *
 * e-Stat の分類軸は「青森」「東京」のように接尾辞を落とした表記を使うことがあるため、
 * 照合は接尾辞 (都/府/県) を除いた短縮形で行う。北海道だけは「北海」にしない
 * (「道」は接尾辞ではなく名前の一部。`prefectureShortName` の規約)。
 */
export const PREFECTURES: ReadonlyArray<{ code: string; name: string; short: string }> =
  fetchPrefectures().map((p) => ({
    code: p.prefCode,
    name: p.prefName,
    short: prefectureShortName(p.prefName),
  }));

const BY_FULL = new Map(PREFECTURES.map((p) => [p.name, p.code]));
const BY_SHORT = new Map(PREFECTURES.map((p) => [p.short, p.code]));

/**
 * 分類軸のメンバー名を照合用に正規化する。**接尾辞はここでは落とさない**。
 *
 * - `都道府県_北海道` → `北海道` (接頭辞を落とす)
 * - `全国農業地域_九州` → `九州`
 * - 空白を除去
 *
 * ★接尾辞 (都/府/県) の除去をここでやってはいけない。`京都` から「都」を落とすと
 * `京` になって京都府が解決できなくなる (テストで実際に検出)。接尾辞の扱いは
 * `lookupPrefectureCode` が「完全名 → 短縮名 → 接尾辞を落とした短縮名」の順に
 * 試すことで吸収する。
 */
export function normalizeAreaName(raw: string): string {
  return raw.replace(/^[^_]*_/, "").replace(/[\s　]/g, "");
}

/**
 * 正規化済みの名前 → 都道府県コード。解決できなければ null。
 *
 * 「京都」(短縮名) と「京都府」(完全名) の両方を、「京」を作らずに解決できるよう
 * 完全一致を先に試す。
 */
export function lookupPrefectureCode(normalized: string): string | null {
  return (
    BY_FULL.get(normalized) ??
    BY_SHORT.get(normalized) ??
    BY_SHORT.get(prefectureShortName(normalized)) ??
    null
  );
}

/**
 * 集計行 (全国 / 地域ブロック / 農政局 / 都府県) — 県ではないので落とす。
 *
 * ★`都府県` を含めるのは畜産統計の「全国農業地域_都府県」(北海道以外の合計) 対策。
 * 「京都府」はこの語を含まないので誤爆しない。
 */
export function isAggregateAreaName(raw: string): boolean {
  return /全国|地域|農政局|ブロック|都府県|計$/.test(raw);
}

/**
 * 海のない 8 県。海面漁業など海に関わる統計の表は、この 8 県の行を最初から持たない。
 * 照合はこの完全名で行う (`resolveAreaAxis` の `missingPrefectures` と同じ形)。
 */
export const INLAND_PREFECTURES: readonly string[] = INLAND_PREFECTURE_CODES.map((code) => {
  const name = prefectureNameOf(code);
  if (!name) throw new Error(`INLAND_PREFECTURE_CODES に未知のコード: ${code}`);
  return name;
});

/**
 * 写像で解決できなかった県が、表の対象範囲から見て想定どおりかを判定する。
 *
 * - `coverage` 未指定: 47 県すべてが解決できていなければならない (従来どおり)
 * - `coastal`: 欠けてよいのは海のない 8 県**ちょうど**。1 県でも多い・少ない・違えば false
 *   (沿岸県が欠けたら写像の誤りなので、宣言で黙らせない)
 */
export function hasExpectedCoverage(
  missingPrefectures: readonly string[],
  coverage?: "coastal",
): boolean {
  if (!coverage) return missingPrefectures.length === 0;
  const inland = new Set(INLAND_PREFECTURES);
  return (
    missingPrefectures.length === inland.size &&
    missingPrefectures.every((name) => inland.has(name))
  );
}

export interface AreaAxisMember {
  code: string;
  name: string;
}

/**
 * `TABLE_INF.SURVEY_DATE` → 4 桁年。
 *
 * 都道府県を cat 軸に持つ表は **time 軸自体を持たない**ことが多い (単年の調査なので
 * 時間軸を切る必要がない)。応答の値に `@time` が付かないため、年は表のメタから採る。
 * 実測フォーマット: `"202301-202312"` (患者調査 2023) / `"202501-202512"` (畜産統計 2025)。
 *
 * 推測しない: 4 桁年として妥当な値を取り出せなければ null を返し、呼び元が fail する。
 */
export function surveyYearFromDate(surveyDate: unknown): string | null {
  const s = typeof surveyDate === "number" ? String(surveyDate) : surveyDate;
  if (typeof s !== "string") return null;
  const m = /^(\d{4})/.exec(s.trim());
  if (!m) return null;
  const year = Number(m[1]);
  return year >= 1900 && year <= 2100 ? m[1] : null;
}

export interface AreaAxisMapping {
  /** 分類軸コード → 都道府県コード (5 桁) */
  byCode: Map<string, string>;
  /** 県として解決できず、集計行でもなかったメンバー (診断用) */
  unresolved: AreaAxisMember[];
  /** 解決できなかった都道府県 (47 に満たない場合) */
  missingPrefectures: string[];
}

/**
 * 分類軸のメンバー一覧 → 都道府県コード写像。
 *
 * `scheme`:
 *   - `seq-pref`: コード n → 都道府県番号 (n-1)。**名前でも検証**し、1 件でも食い違えば
 *     その要素を unresolved に落とす (黙って別の県に割り当てない)
 *   - `name`: 名前だけで解決する (コードが任意の表用)
 *
 * どちらも集計行 (全国 / 農業地域 / 農政局) は静かに落とす。
 */
export function resolveAreaAxis(
  members: readonly AreaAxisMember[],
  scheme: "seq-pref" | "name",
): AreaAxisMapping {
  // 「１北海道」「01　北海道」のように県番号を前に付ける表は、番号と名前が一致する行だけを県とする。
  // 番号の無い「北海道」(国有林の森林管理局) や医療圏の行を県と取り違えないため
  if (scheme === "name") {
    const numbered = new Map<string, string>();
    for (const m of members) {
      const parts = /^(\d{1,2})\s*(\D.*)$/.exec(m.name.normalize("NFKC"));
      const code = parts && lookupPrefectureCode(normalizeAreaName(parts[2]));
      if (code && to2DigitPrefCode(code) === to2DigitPrefCode(parts[1])) numbered.set(m.code, code);
    }
    if (new Set(numbered.values()).size === PREFECTURES.length && numbered.size === PREFECTURES.length) {
      return { byCode: numbered, unresolved: members.filter((m) => !numbered.has(m.code)), missingPrefectures: [] };
    }
  }

  const byCode = new Map<string, string>();
  const unresolved: AreaAxisMember[] = [];

  for (const m of members) {
    if (isAggregateAreaName(m.name)) continue;
    const byName = lookupPrefectureCode(normalizeAreaName(m.name));

    if (scheme === "name") {
      if (byName) byCode.set(m.code, byName);
      else unresolved.push(m);
      continue;
    }

    // seq-pref: コード n → 県番号 n-1。名前と一致した場合だけ採用する
    // (配列の並び順に依存せず、県番号から 5 桁コードを組み立てる)
    const n = Number(m.code);
    const seq =
      Number.isInteger(n) && n >= 2 && n <= 48 ? `${String(n - 1).padStart(2, "0")}000` : undefined;
    if (seq && seq === byName) byCode.set(m.code, seq);
    else unresolved.push(m);
  }

  const mapped = new Set(byCode.values());
  const missingPrefectures = PREFECTURES.filter((p) => !mapped.has(p.code)).map((p) => p.name);

  return { byCode, unresolved, missingPrefectures };
}

// ---------------------------------------------------------------------------
// compound-name: 名称に「時間_年_地域コード_地域名_分類コード_分類名」を連結した分類軸
// ---------------------------------------------------------------------------

/** `CompoundNameAreaAxis` の写像に要る部分 (`types.ts` の宣言と同じ形)。 */
export interface CompoundNameSpec {
  separator: string;
  fields: readonly CompoundNameField[];
  classCode: string;
  yearOffset?: number;
}

/** 名称を分解した結果。`areaCode` は名称のままの桁 (2 桁=全国・県 / 5 桁=市区町村) */
export interface CompoundNameParts {
  time: string;
  areaCode: string;
  areaName: string;
  classCode: string;
}

const COMPOUND_REQUIRED_FIELDS: readonly CompoundNameField[] = ["time", "area", "class"];

/** 宣言の形を確かめる。`time`・`area`・`class` が 1 つずつ無い宣言では何も解決できないので止める */
function assertCompoundSpec(spec: CompoundNameSpec): void {
  if (!spec.separator) throw new Error("compound-name: separator が空");
  if (!spec.classCode) throw new Error("compound-name: classCode が空");
  for (const field of new Set(spec.fields)) {
    const count = spec.fields.filter((f) => f === field).length;
    if (count !== 1) throw new Error(`compound-name: fields の ${field} が ${count} 回ある`);
  }
  for (const field of COMPOUND_REQUIRED_FIELDS) {
    if (!spec.fields.includes(field)) throw new Error(`compound-name: fields に ${field} が無い`);
  }
}

/**
 * 連結された名称 1 件を分解する (純関数)。
 *
 * 区切りの数が `fields` と違う・時間が 10 桁でない・`year` が時間の先頭 4 桁と違う・地域コードが
 * 2 桁でも 5 桁でもない名称は throw する。想定外の形を黙って捨てると、表の形が変わったときに
 * 一部の地域だけ静かに欠ける (欠けた地域は「値が無い」と区別できない)。
 */
export function parseCompoundName(name: string, spec: CompoundNameSpec): CompoundNameParts {
  assertCompoundSpec(spec);
  const parts = name.split(spec.separator);
  if (parts.length !== spec.fields.length) {
    throw new Error(
      `compound-name: 区切り "${spec.separator}" で ${parts.length} 部分 (想定 ${spec.fields.length}): ${name}`,
    );
  }
  const at = (field: CompoundNameField): string | undefined => {
    const i = spec.fields.indexOf(field);
    return i < 0 ? undefined : parts[i].trim();
  };
  const time = at("time")!;
  const areaCode = at("area")!;
  const classCode = at("class")!;
  if (!/^\d{10}$/.test(time)) throw new Error(`compound-name: 時間が 10 桁の数字でない (${time}): ${name}`);
  const year = at("year");
  if (year !== undefined && year !== time.slice(0, 4)) {
    throw new Error(`compound-name: 年 ${year} が時間 ${time} と食い違う: ${name}`);
  }
  if (!/^\d+$/.test(areaCode) || (areaCode.length !== 2 && areaCode.length !== 5)) {
    throw new Error(`compound-name: 地域コードが 2 桁でも 5 桁でもない (${areaCode}): ${name}`);
  }
  if (!classCode) throw new Error(`compound-name: 分類コードが空: ${name}`);
  return { time, areaCode, areaName: at("areaName") ?? "", classCode };
}

export interface CompoundAreaMapping {
  /** 分類軸コード → 取り込みの `@area` (県 NN000 / 市区町村 5 桁) と `@time`。classCode の行だけ */
  byCode: Map<string, { area: string; time: string }>;
  /** 軸のどの分類の行にも現れなかった都道府県 (完全名)。空でなければ写像の誤り */
  missingPrefectures: string[];
  /** classCode の行に現れた市区町村コードの数 (診断用) */
  cityCount: number;
}

/**
 * 連結名称の分類軸メンバー一覧 → 地域写像 (純関数)。
 *
 * - **全メンバー**を分解する (classCode 以外の行も)。1 件でも想定外の形なら throw
 * - 地域コード 2 桁: `00` は全国として落とす。`01`〜`47` は `NN000` にし、名称が県名と一致しなければ throw
 * - 地域コード 5 桁: 現行の市区町村マスタ (`currentCityCodes`) に無ければ throw。政令市と区、東京の特別区部と
 *   23 区はどちらもマスタにあるので両方残す (`isIngestableCityCode` と同じ扱い。どちらを見せるかは表示側が決める)
 * - 同じ (地域, 時間) に classCode の行が 2 つあれば throw (値が上書きされて片方が消えるため)
 *
 * 写像に無い地域 (表に行が無い市区町村) は値を作らない。0 にも欠測行にもしない。
 */
export function resolveCompoundAreaAxis(
  members: readonly AreaAxisMember[],
  spec: CompoundNameSpec,
  currentCityCodes: ReadonlySet<string>,
): CompoundAreaMapping {
  const byCode = new Map<string, { area: string; time: string }>();
  const seen = new Map<string, string>();
  const prefNameByCode = new Map(PREFECTURES.map((p) => [p.code, p.name]));
  const axisPrefectures = new Set<string>();
  let cityCount = 0;

  for (const m of members) {
    const parsed = parseCompoundName(m.name, spec);
    let area: string;
    if (parsed.areaCode.length === 2) {
      if (parsed.areaCode === "00") continue; // 全国
      // 経済構造実態調査は県 (01〜47) の後ろに東京特別区と政令市を 61 からの連番で並べる。市区町村コードではないので使わない
      if (Number(parsed.areaCode) >= 61) continue;
      area = to5DigitPrefCode(parsed.areaCode);
      const prefName = prefNameByCode.get(area);
      if (!prefName) throw new Error(`compound-name: 都道府県コード ${parsed.areaCode} が 01〜47 にない: ${m.name}`);
      if (lookupPrefectureCode(normalizeAreaName(parsed.areaName)) !== area) {
        throw new Error(`compound-name: 地域名 ${parsed.areaName} が県コード ${parsed.areaCode} (${prefName}) と一致しない: ${m.name}`);
      }
      axisPrefectures.add(area);
    } else {
      if (!currentCityCodes.has(parsed.areaCode)) {
        throw new Error(`compound-name: 市区町村コード ${parsed.areaCode} が現行の市区町村マスタに無い: ${m.name}`);
      }
      area = parsed.areaCode;
    }
    if (parsed.classCode !== spec.classCode) continue;

    const time = `${Number(parsed.time.slice(0, 4)) + (spec.yearOffset ?? 0)}${parsed.time.slice(4)}`;
    const key = `${area}|${time}`;
    const previous = seen.get(key);
    if (previous) throw new Error(`compound-name: ${key} に分類 ${spec.classCode} の行が 2 つある (${previous} / ${m.code})`);
    seen.set(key, m.code);
    byCode.set(m.code, { area, time });
    if (area.length === 5 && !isPrefectureAreaCode(area)) cityCount++;
  }

  // 事業所の無い県は、その分類の行ごと表に載らない。県の写像の誤りとは区別し、軸全体で 47 県そろうかを見る
  const missingPrefectures = PREFECTURES.filter((p) => !axisPrefectures.has(p.code)).map((p) => p.name);
  return { byCode, missingPrefectures, cityCount };
}

// ---------------------------------------------------------------------------
// seq-municipality: 名称だけの市町村を地域コード順に並べた分類軸
// ---------------------------------------------------------------------------

/** 市区町村マスタのうち写像に要る部分。`cityName` は「東京都 府中市」のように県名から始まる */
export interface MunicipalityMaster {
  cityCode: string;
  cityName: string;
  level: string;
}

const MUNICIPALITY_LEVEL = "2";
/** 23 区を 1 行にまとめた名称と、マスタ側の「特別区部」。市町村ではないので両方から外す */
const TOKYO_SPECIAL_WARDS = { rowName: "特別区", cityCode: "13100" } as const;

/** 表とマスタで字体が違う市町村名 (檮原町 / 梼原町) をそろえる */
function normalizeMunicipalityName(name: string): string {
  return name.replace(/[\s_]/g, "").replace(/檮/g, "梼");
}

/**
 * 市町村名だけの分類軸 → 市区町村コード写像 (純関数)。
 *
 * 作物統計の市町村別データ (0004039028 など) は、名称が「府中市」のような市町村名だけで、県名もコードも持たない。
 * 同名の市町村 (府中市・伊達市・川崎町など) は名前だけでは決まらないが、行は**全国地方公共団体コードの順**に並ぶので、
 * 並び順でマスタの市町村と 1 対 1 に対応させ、名前でも検証する。年によっては `新潟県_新潟市` のように県名が付く。
 *
 * 表がマスタの市町村を過不足なく順番どおりに持つときだけ写像を返す。1 件でも余る・欠ける・順番が違うなら
 * throw する (ずれたまま進むと、別の市町村の値として配信されるため)。
 */
export function resolveSequentialMunicipalityAxis(
  members: readonly AreaAxisMember[],
  cities: readonly MunicipalityMaster[],
): Map<string, string> {
  const master = cities
    .filter((c) => c.level === MUNICIPALITY_LEVEL && c.cityCode !== TOKYO_SPECIAL_WARDS.cityCode)
    .sort((a, b) => a.cityCode.localeCompare(b.cityCode));
  const rows = members.filter((m) => !m.name.endsWith(TOKYO_SPECIAL_WARDS.rowName));
  if (rows.length !== master.length) {
    throw new Error(`seq-municipality: 表の市町村 ${rows.length} 件がマスタの ${master.length} 件と違う`);
  }
  const byCode = new Map<string, string>();
  rows.forEach((row, i) => {
    const { cityCode, cityName } = master[i];
    const withPrefecture = normalizeMunicipalityName(cityName);
    const withoutPrefecture = normalizeMunicipalityName(cityName.slice(cityName.indexOf(" ") + 1));
    const rowName = normalizeMunicipalityName(row.name);
    if (rowName !== withoutPrefecture && rowName !== withPrefecture) {
      throw new Error(`seq-municipality: ${i + 1} 行目の ${row.name} が ${cityName} (${cityCode}) と違う`);
    }
    byCode.set(row.code, cityCode);
  });
  return byCode;
}
