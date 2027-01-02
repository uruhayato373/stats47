import { isCityAreaCode, isPrefectureAreaCode, NATIONAL_AREA_CODE, PREFECTURE_CAPITAL_CITIES, prefectureAreaCodeOf, to2DigitPrefCode } from "@stats47/area";
import { isSsdsTable, prefToCityStatsDataId } from "../ssds/entity-source";
import type { AreaAxisMember } from "../area-axis.js";
import type { AreaRemap, KakeiChousaSource, MetricConfig, SourceConfig } from "../types.js";
import { catalogAxisMembers, fetchAxisMembers } from "./area-axis-fetch.js";
import { fetchEstatData, type EstatFetchResult, type EstatValue } from "./estat-fetch.js";
import { shapeForCity, shapeForPrefecture } from "./shape.js";


/**
 * SSDS の分類名から先頭のコード接頭辞を落とす。
 *
 * e-Stat の CLASS 名は `#A03503_65歳以上人口割合` の形で、**コードが名前に埋まっている**。
 * 都道府県表と市区町村表で同じ指標に別コードが振られているため、コードのまま突き合わせると
 * 一致しない。名前部分だけを比較の鍵にする。
 */
export function stripCatCodePrefix(name: string): string {
  return name.replace(/^#?[A-Za-z0-9]+_/, "").trim();
}

/**
 * 市区町村表の cdCat01 を**指標名の完全一致**で解決する (2026-07-31)。
 *
 * ## なぜ要るか
 *
 * `prefToCityStatsDataId` は「同一 cdCat01 で city 表から取れる」前提だったが、実測すると
 * SSDS は表ごとにコードを振り直している:
 *
 *   都道府県表 0000010201: #A03501 15歳未満 / #A03502 15〜64歳 / #A03503 65歳以上
 *   市区町村表 0000020301: #A03504 15歳未満 / #A03505 15〜64歳 / #A03506 65歳以上
 *
 * 同じ指標に別コードが割り当たっているため、pref のコードを city 表に渡すと 0 行になる
 * (該当データなし)。一致する指標もあるので前提が長く成立して見えていた。
 *
 * ## 安全側の設計
 *
 * - **接頭辞を落とした名前の完全一致だけ**を採る。曖昧一致はしない
 *   (「15歳未満」を「65歳以上」に取り違えたら、47 行そろって値も妥当なので
 *    形状ゲートでは捕まらない。空のままの方がはるかに安全)
 * - 候補が 1 件に定まらなければ null を返す
 * - **コードでの取得が 0 行だったときだけ**呼ぶ。今動いている metric の経路は変わらない
 */
export function resolveCat01ByName(
  prefMembers: readonly AreaAxisMember[],
  cityMembers: readonly AreaAxisMember[],
  prefCat01: string,
): string | null {
  const pref = prefMembers.find((m) => m.code === prefCat01);
  if (!pref) return null;
  const want = stripCatCodePrefix(pref.name);
  if (!want) return null;
  const hits = cityMembers.filter((m) => stripCatCodePrefix(m.name) === want);
  return hits.length === 1 ? hits[0].code : null;
}

/**
 * pref/city 両方の cat01 メンバーを取り、名前一致で city 側のコードを解決する。
 *
 * getMetaInfo が落ちたら **null を返して空のまま進む** (推測で別コードを当てない)。
 */
async function resolveCityCat01(
  appId: string,
  prefStatsDataId: string,
  cityStatsDataId: string,
  prefCat01: string,
): Promise<string | null> {
  // 分類名は目録 (estat-catalog/meta) から読む。目録に無い表だけ live の getMetaInfo に頼る
  const members = (id: string) => catalogAxisMembers(id, "cat01", null).catch(() => fetchAxisMembers(appId, id, "cat01"));
  try {
    const [prefMeta, cityMeta] = await Promise.all([members(prefStatsDataId), members(cityStatsDataId)]);
    return resolveCat01ByName(prefMeta.members, cityMeta.members, prefCat01);
  } catch {
    return null;
  }
}

/**
 * 家計調査 (0003348235/0003348239) の @area は都道府県コードではなく
 * 県庁所在市コード (原則 NN003、例外: 福岡市=40004。40003 は北九州市)。
 * サイトの慣行 (既存 675 metric) に合わせ、県庁所在市の値を都道府県コード NN000 に写像する。
 * 全国 (00000) と県庁所在市以外の大都市 (川崎/相模原/浜松/堺/北九州) は対象外として捨てる。
 */
const KAKEI_CITY_TO_PREF = new Map(PREFECTURE_CAPITAL_CITIES.map(area => [area.estatAreaCode, area.prefectureCode]));
export function remapKakeiAreas(values: EstatValue[]): EstatValue[] {
  const out: EstatValue[] = [];
  for (const v of values) {
    const pref = KAKEI_CITY_TO_PREF.get(v["@area"]);
    if (!pref) continue;
    out.push({ ...v, "@area": pref });
  }
  return out;
}

/** 県庁所在市が政令市 (と東京都区部) で、市区町村コードが NN100 の県。福岡市は 40130、山口市は 35203、ほかは NN201 */
const DESIGNATED_CAPITAL_PREFECTURES = ["01", "04", "11", "12", "13", "14", "15", "22", "23", "26", "27", "28", "33", "34", "43"];
const IRREGULAR_CAPITAL_CITY_CODES: Readonly<Record<string, string>> = { "35": "35203", "40": "40130" };
/** 政令市になる前の市のコード。同じ年に今のコードの行が無いときだけ使う (小売物価統計の 2000 年からの表が両方を持つ) */
const FORMER_CAPITAL_CITY_CODES = new Set(["11244", "15201", "22201", "33201", "43201"]);
const CAPITAL_CITY_CODES = new Set(
  PREFECTURE_CAPITAL_CITIES.map(({ prefectureCode }) => {
    const pref = to2DigitPrefCode(prefectureCode);
    return IRREGULAR_CAPITAL_CITY_CODES[pref] ?? `${pref}${DESIGNATED_CAPITAL_PREFECTURES.includes(pref) ? "100" : "201"}`;
  }),
);

/** 値の行がどの地域・年・項目のものか (値と単位は含めない) */
const valueIdentity = (v: EstatValue): string =>
  JSON.stringify(Object.entries(v).filter(([key]) => key.startsWith("@") && key !== "@unit").sort(([a], [b]) => a.localeCompare(b)));

/**
 * 市区町村コード 5 桁の地域を、県庁所在市なら都道府県コード (NN000) へ写す (消費者物価指数・小売物価統計など)。
 * 全国・地方・都市階級 (00xxx) と、県庁所在市ではない市は捨てる。
 */
export function remapCapitalCityCodes(values: EstatValue[]): EstatValue[] {
  const toPrefecture = (v: EstatValue): EstatValue => ({ ...v, "@area": prefectureAreaCodeOf(v["@area"]) });
  const current = values.filter((v) => CAPITAL_CITY_CODES.has(v["@area"])).map(toPrefecture);
  const covered = new Set(current.map(valueIdentity));
  const former = values.filter((v) => FORMER_CAPITAL_CITY_CODES.has(v["@area"])).map(toPrefecture).filter((v) => !covered.has(valueIdentity(v)));
  return [...current, ...former];
}

/**
 * 県が 1 つだけの地方の行 → 県。区分ごとに [北海道, 沖縄]。上から順に、行がある最初の区分だけを使う
 * (農林水産省の地域区分・経済産業局の管区・集落営農実態調査の全国農業地域・土地基本調査のブロック。表の地域の名前で 2026-12-31 に確認)。
 * 土地基本調査は北海道だけがブロックの行で、沖縄県は県の行がある
 */
const SINGLE_PREFECTURE_REGION_CODES: readonly (readonly [string, string | null])[] = [["00042", "00057"], ["90010", "90090"], ["00004", "00014"], ["N0002", null]];

/**
 * 北海道・沖縄の値が地方の行にしか無い表で、県 1 つだけの地方の行を県へ写す。
 * 年や品目によって県の行もある表 (作物統計など) では、同じ項目の県の行に数値があればそれを使い、地方の行は捨てる (値を 2 重にしない)。
 */
export function remapSinglePrefectureRegions(values: EstatValue[]): EstatValue[] {
  const areas = new Set(values.map((v) => v["@area"]));
  const codes = SINGLE_PREFECTURE_REGION_CODES.find((pair) => pair.some((code) => code !== null && areas.has(code)));
  if (!codes) return values;
  const regions = new Map([[codes[0], "01000"], ...(codes[1] === null ? [] : [[codes[1], "47000"] as const])]);
  const prefectures = new Set(regions.values());
  const hasNumber = (v: EstatValue): boolean => String(v.$ ?? "").trim() !== "" && Number.isFinite(Number(v.$));
  const own = new Set(values.filter((v) => prefectures.has(v["@area"]) && hasNumber(v)).map(valueIdentity));
  const fromRegion = values.flatMap((v) => {
    const area = regions.get(v["@area"]);
    const mapped = area ? { ...v, "@area": area } : null;
    return mapped && !own.has(valueIdentity(mapped)) ? [mapped] : [];
  });
  const covered = new Set(fromRegion.map(valueIdentity));
  return [
    ...values.filter((v) => !regions.has(v["@area"]) && !(prefectures.has(v["@area"]) && covered.has(valueIdentity(v)))),
    ...fromRegion,
  ];
}

/**
 * 県コードが 2 つずれていることを、表の地域の名前 (03000 = 北海道、49000 = 沖縄) で確かめた表 (2026-12-31 確認)。
 * 事業所の無い県は行ごと無く、値の行だけでは見分けられないので、`prefecture-code-offset-2` を使えるのはここにある表だけにする
 * (`__tests__/supplemental-values.test.ts` が全指標を照合する)。
 */
export const OFFSET_PREFECTURE_CODE_TABLES: ReadonlySet<string> = new Set([
  "0003325921", "0003325922", "0003325923", "0003325924", "0003325926", "0003325928",
  "0003389992", "0003389993", "0003389994", "0003389995", "0003389997", "0003389999",
  "0003432907", "0003432908", "0003432909", "0003432910", "0003432912", "0003432914",
  "0003448119", "0003448120", "0003448121", "0003448122", "0003448124", "0003448125",
]);

/**
 * 県コードが一律に 2 つ大きい表 (工業統計調査 2017〜2020 年の産業編) を正しいコードへ戻す。02000 は「全国計」。
 * 正しいコードの北海道 (01000)・全国 (00000) がある表や、北海道から沖縄までの範囲 (03000〜49000) に行が無い表はずれていないので止める。
 */
export function remapOffsetPrefectureCodes(values: EstatValue[]): EstatValue[] {
  // 2 つ小さい番号が県のコードになる行だけを県とみなす (下 3 桁が 000 でない市区町村の行は、引いても県のコードにならない)
  const shifted = values.flatMap((v) => {
    const area = String(Number(v["@area"]) - 2000).padStart(v["@area"].length, "0");
    return isPrefectureAreaCode(area) ? [{ ...v, "@area": area }] : [];
  });
  if (shifted.length === 0 || values.some((v) => v["@area"] === "01000" || v["@area"] === NATIONAL_AREA_CODE)) throw new Error("prefecture-code-offset-2: 県コードが 2 つずれた表ではない");
  return shifted;
}

/**
 * 米生産費の 2016 年の 4 表。関東と北陸の 10 県の値が、原典の並び (北陸 → 関東) のまま県コードの順の欄に入っている。
 * 前後の年 (2014〜2018) と比べると、13 項目すべてで並べ替えたほうが合う (10a 当たり費用の対数の差の平均 0.366 → 0.154。2026-12-31 に確認)。
 */
export const RICE_COST_2016_TABLES: ReadonlySet<string> = new Set(["0003290193", "0003290194", "0003290195", "0003290196"]);
const RICE_COST_2016_LABELS = ["08", "09", "10", "11", "12", "14", "15", "16", "17", "18"];
const RICE_COST_2016_ACTUAL = ["15", "16", "17", "18", "08", "09", "10", "11", "12", "14"];

/** 米生産費の 2016 年の表の県コードを、値の本当の県へ直す。2016 年でない行がある表はずれていないので止める */
export function remapRiceCost2016(values: EstatValue[]): EstatValue[] {
  if (values.some((v) => !v["@time"]?.startsWith("2016"))) throw new Error("rice-cost-2016-order: 2016 年の表ではない");
  return values.map((v) => {
    const i = RICE_COST_2016_LABELS.indexOf(to2DigitPrefCode(v["@area"]));
    return i < 0 ? v : { ...v, "@area": prefectureAreaCodeOf(RICE_COST_2016_ACTUAL[i]) };
  });
}

const AREA_REMAPPERS: Readonly<Record<AreaRemap, (values: EstatValue[]) => EstatValue[]>> = {
  "kakei-capital-city": remapKakeiAreas,
  "capital-city-code": remapCapitalCityCodes,
  "single-prefecture-region": remapSinglePrefectureRegions,
  "prefecture-code-offset-2": remapOffsetPrefectureCodes,
  "rice-cost-2016-order": remapRiceCost2016,
};

/** 宣言された方式で地域を都道府県コードへそろえる。主出典と補完の表で同じものを使う */
export function remapAreas(values: EstatValue[], remap: AreaRemap): EstatValue[] {
  return AREA_REMAPPERS[remap](values);
}

/** 主出典の地域を都道府県コードへそろえる。家計調査と、`areaRemap` を宣言した表だけが対象 */
export function remapPrimaryAreas(source: SourceConfig, values: EstatValue[]): EstatValue[] {
  if (source.kind === "kakei-chousa") return remapKakeiAreas(values);
  if (source.kind === "estat" && source.areaRemap) return remapAreas(values, source.areaRemap);
  return values;
}

/**
 * kakei-chousa は e-Stat API の通常テーブル (statsDataId + cdCat01/cdCat02 filter)。
 * filter に格納されたパラメータを estat source と同形に写して同一経路で fetch する。statsDataId が無ければ null。
 */
export function kakeiEstatSource(source: KakeiChousaSource): Extract<SourceConfig, { kind: "estat" }> | null {
  const filter = (source.filter ?? {}) as {
    statsDataId?: string;
    cdCat01?: string;
    cdCat02?: string;
    // 品目を合算して 1 指標にする (例: 情報通信関係費 = 固定電話+移動電話+NHK+ケーブルTV+他の受信料)。
    // 家計調査は品目ごとに cdCat01 が分かれており総数コードが無いので estat と同じ axisSum を使う
    axisSum?: Extract<SourceConfig, { kind: "estat" }>["axisSum"];
    // 同じ表の費目の割合 (例: 住居 ÷ 消費支出)。分子・分母は estat と同じ axisRatio で取る
    axisRatio?: Extract<SourceConfig, { kind: "estat" }>["axisRatio"];
  };
  if (!filter.statsDataId) return null;
  return {
    kind: "estat",
    statsDataId: filter.statsDataId,
    cdCat01: filter.cdCat01,
    cdCat02: filter.cdCat02,
    axisSum: filter.axisSum,
    axisRatio: filter.axisRatio,
  };
}

/**
 * 取り込みが県の values.json に書く行を、`years` で絞らずに返す (e-Stat の実在年の台帳用)。
 * 取得・家計調査の写像・県の判定・値の読み方は processOne と同じ経路を通り、年の絞り込みだけを外す。
 * 補完元 (supplementalSources) は別の表なので足さない。
 */
export async function fetchPrefectureRowsAllYears(
  appId: string,
  config: MetricConfig,
  src: Extract<SourceConfig, { kind: "estat" }>,
): Promise<{ rows: ReadonlyArray<{ areaCode: string; yearCode: string; value: number | null }>; raw: EstatFetchResult["raw"] }> {
  const fetched = await fetchEstatData(appId, src);
  const values = remapPrimaryAreas(config.source, fetched.values);
  return { rows: shapeForPrefecture({ ...config, years: "all" }, values).rows, raw: fetched.raw };
}

/**
 * 市区町村の取り出し条件。citySource があればそれ、社会・人口統計体系なら県の表に対応する市区町村の表、
 * ほかの調査は県と市区町村の行を 1 枚に持つ表が多いので、市区町村を対象に含む指標なら県と同じ表。取れない表なら null。
 * 地域を写し替えて県の値にしている表 (areaRemap・areaAxis) の市区町村の行は、そのままでは読めないので対象にしない。
 * 台帳の行のキーに使う。cdCat01 の引き直しは取得時に行うので、ここでは引き直す前の条件を返す。
 */
export function cityEstatSource(
  config: MetricConfig,
  src: Extract<SourceConfig, { kind: "estat" }>,
): Extract<SourceConfig, { kind: "estat" }> | null {
  if (config.citySource) return config.citySource;
  const cityStatsDataId = prefToCityStatsDataId(src.statsDataId);
  if (cityStatsDataId) return { ...src, statsDataId: cityStatsDataId };
  const sameTable = config.source.kind === "estat" && config.entities.includes("city") && !isSsdsTable(src.statsDataId) && !src.areaRemap && !src.areaAxis;
  return sameTable ? src : null;
}

const SENDAI_04110: Readonly<Record<string, string>> = { "04110": "04100" };

/**
 * 市区町村の表が、政令市と東京都区部だけを標準の地域コードでない番号で持つときの対応 (statsDataId → 表のコード → 標準のコード)。
 * 人口動態総覧 0003411564 は横浜市が 14010・都区部が 13010 で、そのまま読むとマスタに無いコードとして 21 地域が黙って抜ける
 * (2026-12-22 に表の名称とマスタの名称で 1 対 1 を確認)。
 */
const CITY_CODE_ALIASES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "0003411564": {
    "01010": "01100", // 札幌市
    "04010": "04100", // 仙台市
    "11010": "11100", // さいたま市
    "12010": "12100", // 千葉市
    "13010": "13100", // 特別区部
    "14010": "14100", // 横浜市
    "14020": "14130", // 川崎市
    "14050": "14150", // 相模原市
    "15030": "15100", // 新潟市
    "22010": "22100", // 静岡市
    "22030": "22130", // 浜松市
    "23010": "23100", // 名古屋市
    "26010": "26100", // 京都市
    "27010": "27100", // 大阪市
    "27040": "27140", // 堺市
    "28010": "28100", // 神戸市
    "33030": "33100", // 岡山市
    "34010": "34100", // 広島市
    "40010": "40100", // 北九州市
    "40020": "40130", // 福岡市
    "43030": "43100", // 熊本市
  },
  // 社会教育調査 平成27年度の市町村別の表。仙台市だけが 04110 (表の名称は「宮城県-仙台市」。2027-01-02 にメタ情報で確認)
  "0003348924": SENDAI_04110,
  "0003348925": SENDAI_04110,
  "0003366029": SENDAI_04110,
  "0003366270": SENDAI_04110,
  "0003366271": SENDAI_04110,
};

/** 表が独自に振った市のコードを標準のコードへ直す。対応の無い表はそのまま返す */
export function normalizeCityCodes(statsDataId: string, values: EstatValue[]): EstatValue[] {
  const aliases = CITY_CODE_ALIASES[statsDataId];
  if (!aliases) return values;
  return values.map((v) => (aliases[v["@area"]] ? { ...v, "@area": aliases[v["@area"]] } : v));
}

/** 取得に成功した市区町村の表・項目を値と一緒に返す。実在年調査と本取り込みが同じ経路を使う。 */
export async function fetchCityData(
  appId: string,
  config: MetricConfig,
  src: Extract<SourceConfig, { kind: "estat" }>,
  fetchSource = fetchEstatData,
  resolveCategory = resolveCityCat01,
): Promise<(EstatFetchResult & { source: Extract<SourceConfig, { kind: "estat" }> }) | null> {
  let source = cityEstatSource(config, src);
  if (!source) return null;
  let fetched = await fetchSource(appId, source);
  // 指標名の完全一致による再解決は、明示citySourceがなく最初の取得が0件の場合だけ。
  if (!config.citySource && fetched.values.length === 0 && src.cdCat01) {
    const alt = await resolveCategory(appId, src.statsDataId, source.statsDataId, src.cdCat01);
    if (alt) {
      source = { ...source, cdCat01: alt };
      fetched = await fetchSource(appId, source);
    }
  }
  return { ...fetched, values: normalizeCityCodes(source.statsDataId, fetched.values), source };
}

/**
 * 取り込みが cities.json に書く行を、`years` で絞らずに返す (e-Stat の実在年の台帳用)。
 * 表の選び方・cdCat01 の引き直し・現行の市区町村マスタにあるコードだけを採る判定は processOne と同じ。
 * 補完元 (supplementalSources) は足さない。市区町村の表が無ければ null。
 */
export async function fetchCityRowsAllYears(
  appId: string,
  config: MetricConfig,
  src: Extract<SourceConfig, { kind: "estat" }>,
): Promise<{ rows: ReadonlyArray<{ areaCode: string; yearCode: string; value: number | null }>; raw: EstatFetchResult["raw"] } | null> {
  const fetched = await fetchCityData(appId, config, src);
  if (!fetched) return null;
  return { rows: shapeForCity({ ...config, years: "all" }, fetched.values, fetched.source).rows, raw: fetched.raw };
}

/** 5 桁エリアコード判定 (都道府県集計行 NN000) */


/** 5 桁市区町村コード判定 (NNxyz, xyz≠000, 県 01-47) */


/**
 * 市区町村として取り込むコードか。5 桁の形式に加えて、現行の市区町村マスタにあることを要求する。
 * 国勢調査の「2000年市区町村含む」表は合併前の旧町村 (「（旧：家島町）」等) を別コードで返し、
 * 形式だけでは現行と区別できない (2026-09-30 実測: 0004065882 の市区町村 3,736 = 現行 1,913 +
 * 旧 1,823、マスタとの重複 0。既存 cities.json 39 指標 816,460 行にマスタ外コードは 0)。
 */
export function isIngestableCityCode(code: string, currentCities: ReadonlyMap<string, string>): boolean {
  return isCityAreaCode(code) && currentCities.has(code);
}

/**
 * 社会・人口統計体系: 都道府県表 statsDataId → 市区町村表 statsDataId を解決。
 *
 * metric は pref 表 (00000101xx / 00000102xx) のみを source に持つため、city データは
 * 同一 cdCat01 で対応する city 表から取得する。マッピング (2026-05-29 実測で確定):
 *   - pref 基礎データ      00000101CC → city 基礎データ(廃置分合処理済)   00000202CC
 *   - pref 社会生活統計指標 00000102CC → city 社会生活統計指標(廃置分合処理済) 00000203CC
 *     (いずれも廃置分合処理済を採用。area マスタ cities.json=1913 件と件数一致し areaName join が
 *      完全になるため。オリジナル(00000201CC,1917件)は master に無い 4 件が join 漏れになる。
 *      値は同一: C3109 0000020203→札幌519, #A05307 0000010201→0000020301 で確認済)
 *   - CC=12(家計)/13(生活時間) は city 表が存在しない → null
 *   - source が初めから市区町村表 (00000202CC / 00000203CC) の市区町村専用 metric はその表を使う
 *     (以前は null を返し、current-balance-ratio-city 等が取り込みで city=skip になっていた)
 */
export { prefToCityStatsDataId } from "../ssds/entity-source";
