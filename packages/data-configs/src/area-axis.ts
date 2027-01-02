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
  PREFECTURE_CAPITAL_CITIES,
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

/**
 * 地域軸のうち、県コード (NN000) と名前が食い違う行。県を農政局の順に並べて番号を振った表 (農業協同組合一斉調査は 15000 = 山梨県) や、
 * 県コードが一律にずれた表 (学校教員統計 2013 年は 04000 = 北海道) をコードのまま読むと、値が別の県に入る。
 */
export function mismatchedPrefectureCodes(members: readonly { code: string; name: string }[]): string[] {
  const shortByCode = new Map(PREFECTURES.map((p) => [p.code, p.short]));
  return members.filter(({ code, name }) => shortByCode.has(code) && !name.includes(shortByCode.get(code)!)).map(({ code, name }) => `${code}=${name}`);
}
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
  // 総合農協統計表 2020 年度の表は大阪を「大坂」と書く
  return raw.replace(/^[^_]*_/, "").replace(/[\s　]/g, "").replace(/^大坂/, "大阪");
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

/** 表が対象とする県の範囲の宣言。未指定は 47 県 */
export type AreaCoverage = "coastal" | "except-okinawa" | { missing: readonly string[] };

/**
 * 写像で解決できなかった県が、表の対象範囲から見て想定どおりかを判定する。
 *
 * - `coverage` 未指定: 47 県すべてが解決できていなければならない (従来どおり)
 * - `coastal`: 欠けてよいのは海のない 8 県**ちょうど**。1 県でも多い・少ない・違えば false
 *   (沿岸県が欠けたら写像の誤りなので、宣言で黙らせない)
 * - `except-okinawa`: 欠けてよいのは沖縄県だけ (内水面の漁協の表・本土復帰前の表は沖縄県の行を持たない)
 * - `{ missing }`: 欠けてよいのは名指しした県**ちょうど** (米の生産費は調査農家のいない東京都・沖縄県の行を持たない)
 */
export function hasExpectedCoverage(
  missingPrefectures: readonly string[],
  coverage?: AreaCoverage,
): boolean {
  if (!coverage) return missingPrefectures.length === 0;
  if (coverage === "except-okinawa") return missingPrefectures.length === 1 && missingPrefectures[0] === "沖縄県";
  const allowed = new Set(coverage === "coastal" ? INLAND_PREFECTURES : coverage.missing);
  return (
    missingPrefectures.length === allowed.size &&
    missingPrefectures.every((name) => allowed.has(name))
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

const ERA_BASE: Readonly<Record<string, number>> = { 昭和: 1925, 平成: 1988, 令和: 2018 };
const ERA_YEAR = "(昭和|平成|令和)(元|\\d{1,2})年";
const eraYear = (era: string, year: string): number => ERA_BASE[era] + (year === "元" ? 1 : Number(year));

/** 時間軸の名称の先頭の年 (`2022年(令和4年)`・`平成２８年`) を西暦で返す。年で始まらなければ null */
export function yearFromTimeName(name: string): string | null {
  const text = name.normalize("NFKC").trim();
  const western = /^(\d{4})年/.exec(text);
  if (western) return western[1];
  const era = new RegExp(`^${ERA_YEAR}`).exec(text);
  return era ? String(eraYear(era[1], era[2])) : null;
}

/**
 * e-Stat に登録された年が、値の年と違う表 (2026-12-31 に、使う表すべての題・統計名と突き合わせて見つけた)。
 *
 * - 0003015511: 題は「平成19年 石油製品製造・輸入業者 … 販売（平成19年）」だが `SURVEY_DATE` は 200901
 * - 国有林野事業統計書の市町村交付金・治山事業: 表の見出しは「2023年度」だが `SURVEY_DATE` は公表の年 (202401-202412)
 * - 00031362xx・00031363xx・00040513xx・00040514xx: 統計名は「平成16年国民生活基礎調査 健康票 第４巻」だが `SURVEY_DATE` は 200601-200612
 */
const TABLE_YEAR_CORRECTIONS: ReadonlyMap<string, number> = new Map([
  ["0003015511", 2007],
  ["0003136256", 2004],
  ["0003136274", 2004],
  ["0003136276", 2004],
  ["0003136294", 2004],
  ["0003136295", 2004],
  ["0003136296", 2004],
  ["0003136299", 2004],
  ["0003136313", 2004],
  ["0004051462", 2004],
  ["0004051459", 2004],
  ["0004051324", 2004],
  ["0003136317", 2004],
  ["0003136315", 2004],
  ["0003136293", 2004],
  ["0003136273", 2004],
  ["0003136261", 2004],
  ["0003136258", 2004],
  ["0002006216", 2019],
  ["0002006256", 2020],
  ["0002067080", 2021],
  ["0002117144", 2022],
  ["0004049045", 2023],
  ["0004049051", 2023],
]);

/** `SURVEY_DATE` に実績の年度でなく公表の年を入れている調査 (野生鳥獣資源利用実態調査: 令和２年度の表が 202104-202203)。年は統計名から読む */
const SURVEYS_DATED_BY_NAME: ReadonlySet<string> = new Set(["00500248"]);

/**
 * time 軸を持たない表の年を、表の情報 (`TABLE_INF`) から決める。
 *
 * 普段は `SURVEY_DATE`。2007・2008 年ごろの表には `SURVEY_DATE` が `0` のものがあり、そのときだけ統計名
 * (`STATISTICS_NAME`) に書かれた調査の年を使う (例 `社会教育調査 平成２０年度 統計表` → 2008)。
 * `平成８年～令和２年患者調査` のような期間は収録範囲なので除く。残る年が 1 つに決まらなければ null を返し、呼び元が fail する。
 * 表題の年 (`平成19年度間` など) は値の対象期間で、調査の年と食い違うので使わない。
 *
 * `SURVEY_DATE` の登録そのものが値の年と違う表は、下の 2 つの一覧で訂正する。
 */
export function surveyYearFromTable(tableInf: unknown): string | null {
  const table = (typeof tableInf === "object" && tableInf !== null ? tableInf : {}) as Record<string, unknown>;
  const corrected = TABLE_YEAR_CORRECTIONS.get(String(table["@id"] ?? ""));
  if (corrected !== undefined) return String(corrected);
  const statCode = String((table.STAT_NAME as Record<string, unknown> | undefined)?.["@code"] ?? "");
  const fromDate = surveyYearFromDate(table.SURVEY_DATE);
  if (!SURVEYS_DATED_BY_NAME.has(statCode) && (fromDate || String(table.SURVEY_DATE ?? "").trim() !== "0")) return fromDate;
  const name = String(table.STATISTICS_NAME ?? "").normalize("NFKC");
  const era = `${ERA_YEAR}度?`;
  const single = name.replace(new RegExp(`${era}\\s*[~〜～―-]\\s*${era}`, "g"), "");
  const years = new Set([...single.matchAll(new RegExp(era, "g"))].map(([, e, n]) => eraYear(e, n)));
  return years.size === 1 ? String([...years][0]) : null;
}

/**
 * 産業と県を 1 つの軸に縦に並べた表から、見出し `group` の行だけを県名にして返す (企業活動基本調査の第 16 表)。
 * 法人土地基本調査 (2003 年) は「土地所在地」と「本社所在地」の県を 1 つの地域の軸に並べる。
 * 年ごとに書き方が違う: `総合計　01 北　海　道` / `総合計_総合計_北海道_2019年度` / `総合計_総合計_01_北海道_2024年度`。
 */
export function selectRowGroup(members: readonly AreaAxisMember[], group: string): AreaAxisMember[] {
  const head = group.replace(/[\s　]/g, "");
  return members.flatMap(({ code, name }) => {
    const text = name.normalize("NFKC").replace(/\s/g, "");
    if (!text.startsWith(head)) return [];
    const rest = text.slice(head.length).replace(/^_?(\d{1,2})?_?/, "").replace(/_\d{4}年度$/, "")
      // 「土地所在地_東北ブロック_青森県」「土地所在地_北海道ブロック」(法人土地基本調査 2003 年)
      .replace(/^[^_]*ブロック_/, "").replace(/^北海道ブロック$/, "北海道");
    return rest ? [{ code, name: rest }] : [];
  });
}

export interface AreaAxisMapping {
  /** 分類軸コード → 都道府県コード (5 桁) */
  byCode: Map<string, string>;
  /** 県として解決できず、集計行でもなかったメンバー (診断用) */
  unresolved: AreaAxisMember[];
  /** 解決できなかった都道府県 (47 に満たない場合) */
  missingPrefectures: string[];
}

/** 県 1 つだけで 1 つの地方になる県。地方の行と県の行が同じ名前で並ぶ */
const SINGLE_PREFECTURE_REGIONS = ["北海道", "沖縄県"] as const;

/**
 * 県 1 つだけの地方 (北海道・沖縄) の行を整理する (`byCode` を直接直す)。
 *
 * - 地方の「北海道」と県の「北海道」が並ぶ表は、後ろにある県の行だけを残す (どちらも同じ値で、両方採ると重複行になる)。
 *   名前に別の区分が付いた行 (「営農活動不明_石川」のような行) が重なるときは直さず、重複の検査で止める。
 * - 北海道の行が「北海道経済産業局」(石油の販売量など) か「北海道地方」(法人建物調査) しか無い表は、その行を北海道とする (範囲は北海道だけ)。
 */
function settleSinglePrefectureRegions(
  members: readonly AreaAxisMember[],
  byCode: Map<string, string>,
  unresolved: AreaAxisMember[],
): void {
  for (const full of SINGLE_PREFECTURE_REGIONS) {
    const prefCode = BY_FULL.get(full)!;
    const rows = members.filter((m) => byCode.get(m.code) === prefCode);
    const plain = (name: string) => /^(?:[（(]都道府県[）)]_|\d{2}_\d{2}_)?(?:北海道|沖縄県?)$/.test(name.replace(/[\s　]/g, ""));
    if (rows.length === 2 && rows.every((m) => plain(m.name))) byCode.delete(rows[0].code);
  }
  const hokkaido = BY_FULL.get("北海道")!;
  if ([...byCode.values()].includes(hokkaido)) return;
  const bureau = unresolved.findIndex((m) => /^北海道(?:経済産業局|地方)$/.test(m.name.trim()));
  if (bureau >= 0) byCode.set(unresolved.splice(bureau, 1)[0].code, hokkaido);
}

/** 県の軸に混ざる、全国の値を年ごとに並べた行 (「2014年」「平成25」「計_2014年」) */
const YEAR_ONLY_ROW = /^(?:計_)?(?:\d{4}年|(?:昭和|平成|令和)(?:\d+|元)年?)(?:産)?$/;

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
  const numbered = new Map<string, string>();
  if (scheme === "name") {
    for (const m of members) {
      const parts = /^(\d{1,2})\s*(\D.*)$/.exec(m.name.normalize("NFKC"));
      const code = parts && lookupPrefectureCode(normalizeAreaName(parts[2]));
      if (code && to2DigitPrefCode(code) === to2DigitPrefCode(parts[1])) numbered.set(m.code, code);
    }
    if (new Set(numbered.values()).size === PREFECTURES.length && numbered.size === PREFECTURES.length) {
      return { byCode: numbered, unresolved: members.filter((m) => !numbered.has(m.code)), missingPrefectures: [] };
    }
    // 「1北海道」「関東_15山梨」「【01】北海道」のように表の独自の通し番号を付ける表 (総合農協統計表 2017〜2019 年度・商業統計) は、
    // 番号が 1〜47 の通しで県名が 47 そろうときだけ、名前で県を決める
    const serial = new Map<string, string>();
    const serialNumbers = new Set<number>();
    for (const m of members) {
      // 生産動態統計の化粧品の表は「関東経済産業局 13 東京都 (百万円)」と、局の名前と単位まで名前に入れる
      const label = m.name.normalize("NFKC").replace(/^.*(?:_|経済産業局|総合事務局)/, "").replace(/\([^()]*円\)\s*$/, "").trim();
      const parts = /^【?(\d{1,2})】?\s*([^\d\s].*)$/.exec(label);
      const code = parts && lookupPrefectureCode(normalizeAreaName(parts[2]));
      if (!code) continue;
      serial.set(m.code, code);
      serialNumbers.add(Number(parts[1]));
    }
    if (
      serial.size === PREFECTURES.length &&
      new Set(serial.values()).size === PREFECTURES.length &&
      serialNumbers.size === PREFECTURES.length &&
      Math.max(...serialNumbers) === PREFECTURES.length
    ) {
      return { byCode: serial, unresolved: members.filter((m) => !serial.has(m.code)), missingPrefectures: [] };
    }
  }

  const byCode = new Map<string, string>();
  const unresolved: AreaAxisMember[] = [];

  for (const m of members) {
    if (isAggregateAreaName(m.name)) continue;
    // 共済統計の「2014年」「平成25」「計_2014年」は県の行の上に並ぶ全国の年次で、県ではない
    if (scheme === "name" && YEAR_ONLY_ROW.test(m.name.normalize("NFKC").trim())) continue;
    // 接頭辞が 2 段の名前 (「市町村認定_東北_青森」「01_00_北海道」) は最後の部分でもう一度引く
    const byName =
      lookupPrefectureCode(normalizeAreaName(m.name)) ??
      (scheme === "name" ? lookupPrefectureCode(normalizeAreaName(m.name.replace(/^.*_/, ""))) : null);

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

  // みかんの収穫量 (2022〜2024 年) は「全国_千葉」のように県の前に全国を付ける。集計行と同じ語なので、ほかに県の行が 1 つも無い表だけで読む
  if (scheme === "name" && byCode.size === 0) {
    for (const m of members) {
      const code = m.name.startsWith("全国_") && lookupPrefectureCode(normalizeAreaName(m.name));
      if (code) byCode.set(m.code, code);
    }
  }

  if (scheme === "name") settleSinglePrefectureRegions(members, byCode, unresolved);

  // 番号付きの表に行の無い県があるとき (国有林の 2018 年度は新潟県が無い) も、番号と名前の一致した県を採る。
  // 欠けてよい県かどうかは呼び出し側が coverage の宣言と照合する
  const numberedPrefectures = new Set(numbered.values());
  if (numberedPrefectures.size === numbered.size && numberedPrefectures.size > new Set(byCode.values()).size) {
    return {
      byCode: numbered,
      unresolved: members.filter((m) => !numbered.has(m.code)),
      missingPrefectures: PREFECTURES.filter((p) => !numberedPrefectures.has(p.code)).map((p) => p.name),
    };
  }

  const mapped = new Set(byCode.values());
  const missingPrefectures = PREFECTURES.filter((p) => !mapped.has(p.code)).map((p) => p.name);

  return { byCode, unresolved, missingPrefectures };
}

/** 北海道の法務局・地検の管区。ほかの 46 都府県は県庁所在地の名前の管区が 1 つずつある */
const HOKKAIDO_BUREAUS = ["札幌", "函館", "旭川", "釧路"] as const;
const BUREAU_CITY_TO_PREFECTURE: ReadonlyMap<string, string> = new Map([
  ...PREFECTURE_CAPITAL_CITIES.map((c) => [c.name.replace(/市$|都区部$|区部$/, ""), c.prefectureCode] as const),
  ...HOKKAIDO_BUREAUS.map((city) => [city, "01000"] as const),
]);
const BUREAU_COUNT = PREFECTURES.length - 1 + HOKKAIDO_BUREAUS.length;

/**
 * 法務局・地方法務局、地方検察庁、地方裁判所の管区の軸 → 都道府県コード写像。
 *
 * 「札幌法務局管内」「東京高検管内」は複数の県を含む上位の管区、「東京地検管内_区検」は内訳なので採らない。
 * 50 管区が 1 回ずつそろわなければ止める (一部の管区だけで県の値を作らない)。
 */
export function resolveBureauAxis(members: readonly AreaAxisMember[]): Map<string, string> {
  const byCode = new Map<string, string>();
  const cities = new Set<string>();
  for (const m of members) {
    const city = /^(.+?)(?:地方法務局|法務局|地検管内|地裁管内)$/.exec(m.name.replace(/[\s　]/g, "").replace(/^.*_/, ""))?.[1];
    const prefCode = city && BUREAU_CITY_TO_PREFECTURE.get(city);
    if (!prefCode) continue;
    if (cities.has(city)) throw new Error(`bureau: ${city} の管区が 2 回ある (${m.code}=${m.name})`);
    cities.add(city);
    byCode.set(m.code, prefCode);
  }
  if (byCode.size !== BUREAU_COUNT) throw new Error(`bureau: 管区が ${byCode.size} 件しか解決できません (想定 ${BUREAU_COUNT})`);
  return byCode;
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
  /** 名称に時間が無い表では undefined (年は調査年から採る) */
  time: string | undefined;
  areaCode: string;
  areaName: string;
  classCode: string;
}

const COMPOUND_REQUIRED_FIELDS: readonly CompoundNameField[] = ["area", "class"];

/** 宣言の形を確かめる。`area`・`class` が 1 つずつ無い宣言では何も解決できないので止める */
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
  const time = at("time");
  const areaCode = at("area")!;
  const classCode = at("class")!;
  if (time !== undefined && !/^\d{10}$/.test(time)) throw new Error(`compound-name: 時間が 10 桁の数字でない (${time}): ${name}`);
  const year = at("year");
  if (year !== undefined && year !== time?.slice(0, 4)) {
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
  surveyYear: string | null = null,
): CompoundAreaMapping {
  // 地域が年と別の軸にある表は、名称に年が無い。推測せず、表の調査年が決まらなければ止める
  if (!spec.fields.includes("time") && !surveyYear) throw new Error("compound-name: 名称に時間が無く、調査年も決められない");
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

    const baseTime = parsed.time ?? `${surveyYear}000000`;
    const time = `${Number(baseTime.slice(0, 4)) + (spec.yearOffset ?? 0)}${baseTime.slice(4)}`;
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

// ---------------------------------------------------------------------------
// code-name: 名前の頭に県・市区町村のコードが付いた分類軸
// ---------------------------------------------------------------------------

/** 「【01100】札幌市」「01202 函館市」「01　　北海道」。2 桁は県、5 桁は市区町村。4 桁 (二次医療圏など) は地域にしない */
const CODED_AREA_NAME = /^[【\[(（]?(\d+)[】\])）]?[\s　_]*(\D.*)$/;

/**
 * 名前の頭に全国地方公共団体コードが付いた分類軸 → 地域コード写像 (純関数)。
 *
 * 工業統計の市区町村編 (0003130818 の cat03) や医療施設調査の市区町村の表 (0003027866 の cat02。県・二次医療圏・
 * 市区町村が 1 つの軸に並ぶ) は、地域が分類軸にあり、名前の頭のコードだけが地域を決める。
 * コードをそのまま信じず、県は県名、市区町村は現行のマスタの名前と照らし、合わない行は地域にしない
 * (合併で消えた市町村と、コードの意味が違う行を別の自治体の値として配信しないため)。
 */
export function resolveCodedAreaAxis(
  members: readonly AreaAxisMember[],
  cities: readonly MunicipalityMaster[],
): { byCode: Map<string, string>; unresolved: AreaAxisMember[]; missingPrefectures: string[] } {
  const prefectureByCode = new Map(PREFECTURES.map((p) => [to2DigitPrefCode(p.code), p]));
  const cityByCode = new Map(cities.map((c) => [c.cityCode, c]));
  const byCode = new Map<string, string>();
  const unresolved: AreaAxisMember[] = [];
  const seen = new Set<string>();
  for (const member of members) {
    const found = CODED_AREA_NAME.exec(member.name.normalize("NFKC").trim());
    if (!found) continue;
    const [, code, rest] = found;
    if (code.length !== 2 && code.length !== 5) continue;
    const name = normalizeMunicipalityName(rest);
    if (code.length === 2) {
      const prefecture = prefectureByCode.get(code);
      if (prefecture && (name === prefecture.name || name === prefecture.short)) { byCode.set(member.code, prefecture.code); seen.add(prefecture.code); }
      else if (prefecture) unresolved.push(member);
      continue;
    }
    const city = cityByCode.get(code);
    if (!city) continue; // 合併で消えた市町村・郡の小計など、現行のマスタに無いコード
    // マスタは「北海道 札幌市」、表は「札幌市」「爾志郡乙部町」「札幌市中央区」。末尾の自治体名で照らす
    const masterName = normalizeMunicipalityName(city.cityName.slice(city.cityName.indexOf(" ") + 1));
    if (name === masterName || name.endsWith(masterName) || masterName.endsWith(name)) byCode.set(member.code, code);
    else unresolved.push(member);
  }
  return { byCode, unresolved, missingPrefectures: PREFECTURES.filter((p) => !seen.has(p.code)).map((p) => p.name) };
}
