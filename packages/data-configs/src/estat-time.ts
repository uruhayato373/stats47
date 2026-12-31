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
 * 時間軸のコードが年でない表 (国民生活基礎調査の `15` = `2022年(令和4年)`) を、時間軸の**名称**の年に直す。
 *
 * コードの先頭 4 桁を年と読む通常経路では、短い通し番号の行が年の範囲外として全部落ちる。
 * 名称からも年を読めなければ推測せず throw する。
 */
export function resolveSerialTimeCodes<T extends { "@time"?: string }>(
  values: T[],
  classObj: unknown,
  statsDataId: string,
): T[] {
  const isSerial = (code: string | undefined) => code !== undefined && !/^\d{4}/.test(code);
  if (!values.some((v) => isSerial(v["@time"]))) return values;

  const asArray = (x: unknown) => (Array.isArray(x) ? x : x ? [x] : []) as Record<string, unknown>[];
  const time = asArray(classObj).find((axis) => axis["@id"] === "time");
  const nameOf = new Map(asArray(time?.CLASS).map((c) => [String(c["@code"]), String(c["@name"])]));

  for (const v of values) {
    const code = v["@time"];
    if (code === undefined || !isSerial(code)) continue;
    const year = yearFromTimeName(nameOf.get(code) ?? "");
    if (!year) {
      throw new Error(`時間コード ${code} の名称から年を決められません (statsDataId=${statsDataId})`);
    }
    v["@time"] = `${year}000000`;
  }
  return values;
}
