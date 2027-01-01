import { surveyYearFromTable, yearFromTimeName } from "./area-axis";

/**
 * time 軸を持たない e-Stat 表の年を補う (2026-07-31 新設)。
 *
 * ## なぜ要るか
 *
 * 単年調査の表 (漁業センサス 2003 等) は `CLASS_OBJ` が tab/cat01/area だけで **time 軸を持たない**。
 * このとき応答の各値に `@time` が付かず、`v["@time"].slice(0, 4)` が
 * `TypeError: Cannot read properties of undefined (reading 'slice')` で落ちる。
 * 原因が読み取れない失敗メッセージのまま、実測で 8 metric が毎回失敗していた。
 *
 * ## 年の出典は config ではなく表のメタ
 *
 * 年は `TABLE_INF.SURVEY_DATE` から採る (areaAxis 経路と同じ規則)。**config.years は使わない**。
 * config は「どの年を採用したいか」の希望であって出典ではないため、年の根拠にすると
 * 出典と違う年でデータを配信してしまう。実際この 8 件は config が 2018 なのに
 * 表は 2003 年調査で、config を根拠にすると 2003 年のデータが 2018 年として出る。
 *
 * `SURVEY_DATE` が `0` の表は、統計名に 1 つだけ書かれた調査の年を使う (`surveyYearFromTable`)。
 * 取り出せなければ**推測せず throw** する (年が違えば別の統計になる)。
 */
export function fillMissingTimeFromSurveyDate<T extends { "@time"?: string }>(
  values: T[],
  tableInf: unknown,
  statsDataId: string,
): T[] {
  if (!values.some((v) => v["@time"] === undefined)) return values;

  const surveyYear = surveyYearFromTable(tableInf);
  if (!surveyYear) {
    throw new Error(
      `time 軸が無く TABLE_INF.SURVEY_DATE からも年を決められません (statsDataId=${statsDataId})`,
    );
  }

  for (const v of values) {
    if (v["@time"] === undefined) v["@time"] = `${surveyYear}000000`;
  }
  return values;
}

/**
 * 時間軸のコードが年でない表 (国民生活基礎調査の `15` = `2022年(令和4年)`、商業動態統計の `27000000` = `平成27年`) を、
 * 時間軸の**名称**の年に直す。
 *
 * コードの先頭 4 桁を年と読む通常経路では、短い通し番号の行が年の範囲外として全部落ちる。
 * 名称が「計」「年計」だけの表 (青果物卸売市場調査の `10` = `計`、ほかは各月) は、調査の期間が 1 月から 12 月までのときだけその年とする。
 * 名称からも年を読めなければ推測せず throw する。`annualOnly` (`timeScope: "annual"`) のときは、月・四半期・年度の行を落とす。
 */
export function resolveSerialTimeCodes<T extends { "@time"?: string }>(
  values: T[],
  classObj: unknown,
  statsDataId: string,
  { tableInf, annualOnly = false }: { tableInf?: unknown; annualOnly?: boolean } = {},
): T[] {
  const isSerial = (code: string | undefined) => code !== undefined && !/^(1[89]|20)\d\d/.test(code);
  if (!values.some((v) => isSerial(v["@time"]))) return values;

  const asArray = (x: unknown) => (Array.isArray(x) ? x : x ? [x] : []) as Record<string, unknown>[];
  const time = asArray(classObj).find((axis) => axis["@id"] === "time");
  const nameOf = new Map(asArray(time?.CLASS).map((c) => [String(c["@code"]), String(c["@name"]).normalize("NFKC").trim()]));
  const surveyDate = String((tableInf as { SURVEY_DATE?: unknown } | undefined)?.SURVEY_DATE ?? "");
  const calendarYear = /^(\d{4})01-\1(12)$/.exec(surveyDate)?.[1] ?? null;

  return values.filter((v) => {
    const code = v["@time"];
    if (code === undefined || !isSerial(code)) return true;
    const name = nameOf.get(code) ?? "";
    if (annualOnly && !/^年?計$/.test(name) && !/年(\(.*\))?$/.test(name)) return false;
    const year = /^年?計$/.test(name) ? calendarYear : yearFromTimeName(name);
    if (!year) {
      throw new Error(`時間コード ${code} の名称から年を決められません (statsDataId=${statsDataId})`);
    }
    v["@time"] = `${year}000000`;
    return true;
  });
}

/**
 * 「2020年10月～2021年9月」のように、前年 10 月から当年 9 月までの 1 年間を 1 時点とする時間軸 (人口推計の増減率の表) を、
 * 終わりの年に直す。コードの先頭 4 桁は始まりの年 (`2020001011`) なので、そのまま読むと 1 年前の値として配信してしまう。
 * 社会・人口統計体系も同じ率を終わりの年 (10 月 1 日現在の人口の年) に載せている。
 */
export function resolvePopulationYearTimeCodes<T extends { "@time"?: string }>(values: T[], classObj: unknown): T[] {
  const asArray = (x: unknown) => (Array.isArray(x) ? x : x ? [x] : []) as Record<string, unknown>[];
  const time = asArray(classObj).find((axis) => axis["@id"] === "time");
  const yearOf = new Map<string, string>();
  for (const c of asArray(time?.CLASS)) {
    const span = /^(\d{4})年10月[~〜-](\d{4})年9月$/.exec(String(c["@name"]).normalize("NFKC").replace(/\s/g, ""));
    if (span && Number(span[2]) === Number(span[1]) + 1) yearOf.set(String(c["@code"]), span[2]!);
  }
  if (yearOf.size === 0) return values;
  return values.map((v) => {
    const year = v["@time"] === undefined ? undefined : yearOf.get(v["@time"]);
    return year ? { ...v, "@time": `${year}000000` } : v;
  });
}
