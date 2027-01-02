import { assertLiveEstatAllowed } from "../../scripts/lib/estat-table-reader.js";
import { fetchCities } from "@stats47/area";
import {
  hasExpectedCoverage,
  resolveAreaAxis,
  resolveBureauAxis,
  resolveCodedAreaAxis,
  resolveCompoundAreaAxis,
  resolveSequentialMunicipalityAxis,
  selectRowGroup,
  surveyYearFromTable,
  type AreaAxisMember,
} from "../area-axis.js";
import type { CompoundNameAreaAxis, SourceConfig } from "../types.js";
import { readAppId } from "./batch-context.js";
import { sumMembers, toEstatValue } from "../estat-transform.js";
import { fetchEstatData, parseEstatValue, type EstatAxisName, type EstatFetchResult, type EstatValue } from "./estat-fetch.js";
import { ESTAT_API, ESTAT_ENDPOINTS } from "../../../estat-api/src/ingest";


/**
 * getMetaInfo で分類軸のメンバー一覧と調査年を取る (areaAxis 用)。
 *
 * 調査年も一緒に返すのは、都道府県を cat 軸に持つ表が **time 軸を持たない**ため
 * (応答の値に `@time` が付かない)。年は `TABLE_INF.SURVEY_DATE` から採る。
 */
export async function fetchAxisMembers(
  appId: string,
  statsDataId: string,
  axis: EstatAxisName,
): Promise<{ members: AreaAxisMember[]; surveyYear: string | null; hasTimeAxis: boolean }> {
  assertLiveEstatAllowed(statsDataId);
  const params = new URLSearchParams({ appId: appId || readAppId(), lang: "J", statsDataId });
  const res = await fetch(`${ESTAT_API.BASE_URL}${ESTAT_ENDPOINTS.GET_META_INFO}?${params}`);
  if (!res.ok) throw new Error(`e-Stat getMetaInfo HTTP ${res.status}`);
  const json = (await res.json()) as Record<string, any>;
  return axisMembersFromMeta(json, statsDataId, axis);
}

/** getMetaInfo の応答 (live でもカタログの写しでも同じ形) から軸のメンバーと調査年を読む。 */
export function axisMembersFromMeta(
  json: Record<string, any>,
  statsDataId: string,
  axis: EstatAxisName,
): { members: AreaAxisMember[]; surveyYear: string | null; hasTimeAxis: boolean; updatedDate: string | null } {
  const metadata = json?.GET_META_INFO?.METADATA_INF;
  const objs = metadata?.CLASS_INF?.CLASS_OBJ;
  const list = Array.isArray(objs) ? objs : objs ? [objs] : [];
  const target = list.find((o: any) => String(o["@id"]) === axis);
  if (!target) throw new Error(`getMetaInfo に軸 ${axis} が無い (statsDataId=${statsDataId})`);
  const cls = Array.isArray(target.CLASS) ? target.CLASS : target.CLASS ? [target.CLASS] : [];
  const updated = metadata?.TABLE_INF?.UPDATED_DATE;
  return {
    members: cls.map((c: any) => ({ code: String(c["@code"]), name: String(c["@name"]) })),
    surveyYear: surveyYearFromTable(metadata?.TABLE_INF),
    hasTimeAxis: list.some((o: any) => String(o["@id"]) === "time"),
    updatedDate: typeof updated === "string" ? updated : typeof updated?.$ === "string" ? updated.$ : null,
  };
}

/**
 * 値を表の写しから読んだときは、分類軸のメンバーも同じ版のカタログの目録 (estat-catalog/meta) から読む。
 * 目録の版 (UPDATED_DATE) が写しの版と違えば、別の版の名前で写像しないよう止める。
 */
export async function catalogAxisMembers(statsDataId: string, axis: EstatAxisName, catalogVersion: string | null) {
  const { SITE } = await import("@stats47/types");
  const res = await fetch(`${SITE.r2PublicBaseUrl.replace(/\/+$/, "")}/estat-catalog/meta/${statsDataId}.json`, { redirect: "error" });
  if (!res.ok) throw new Error(`Catalog meta ${statsDataId}: HTTP ${res.status}`);
  const envelope = (await res.json()) as { response?: Record<string, any> };
  const result = axisMembersFromMeta(envelope.response ?? {}, statsDataId, axis);
  if (catalogVersion !== null && result.updatedDate !== catalogVersion) {
    throw new Error(`Catalog meta ${statsDataId} version ${result.updatedDate} differs from snapshot ${catalogVersion}`);
  }
  return result;
}

/**
 * 都道府県が area 軸ではなく cat 軸に入っている表を取り込む。
 *
 * その軸を **pin せずに**取得し、応答の `@cat0N` を都道府県コードに写して `@area` に置く。
 * 写像は必ず getMetaInfo の CLASS 名で検証し、47 県そろわなければ **fail** する
 * (黙って 40 県で配信すると、形状ゲートのカバレッジ検査に頼ることになり、
 * 「そもそも写像が間違っている」のか「その県にデータが無い」のか区別できなくなる)。
 */
export async function fetchEstatAreaAxis(
  appId: string,
  config: Extract<SourceConfig, { kind: "estat" }>,
  areaAxis: NonNullable<Extract<SourceConfig, { kind: "estat" }>["areaAxis"]>,
): Promise<EstatFetchResult> {
  // 対象軸は pin せずに取得する (pin すると 1 県分しか返らない)。写しがあれば写しから読む
  const fetched = await fetchEstatData(appId, { ...config, areaAxis: undefined }, false, areaAxis.axis !== "area");
  const snapshotSource = fetched.sources.find((source) => source.kind === "estat-table-snapshot");
  const { members, surveyYear, hasTimeAxis } = snapshotSource?.catalogVersion
    ? await catalogAxisMembers(config.statsDataId, areaAxis.axis, snapshotSource.catalogVersion)
    : await fetchAxisMembers(appId, config.statsDataId, areaAxis.axis);
  if (areaAxis.scheme === "bureau") return applyBureauAxis(config.statsDataId, areaAxis.axis, members, fetched, surveyYear);
  if (areaAxis.scheme === "compound-name") {
    return applyCompoundAreaAxis(config.statsDataId, areaAxis, members, fetched, undefined, surveyYear);
  }
  const mapping = areaAxis.scheme === "seq-municipality"
    ? { byCode: resolveSequentialMunicipalityAxis(members, fetchCities()), unresolved: [], missingPrefectures: [] }
    : areaAxis.scheme === "code-name"
    ? resolveCodedAreaAxis(members, fetchCities())
    : resolveAreaAxis("rowGroup" in areaAxis && areaAxis.rowGroup ? selectRowGroup(members, areaAxis.rowGroup) : members, areaAxis.scheme);

  // time 軸が無い表は値に @time が付かないので、調査年をメタから補う。
  // 推測はしない — 取り出せなければ fail する (年が違えば別の統計になってしまう)。
  if (!hasTimeAxis && !surveyYear) {
    throw new Error(
      `time 軸が無く TABLE_INF.SURVEY_DATE からも年を決められません (statsDataId=${config.statsDataId})`,
    );
  }

  // code-name は県の行を持たない表 (市区町村だけ) もある。1 件も解決できないときだけ止める
  if (areaAxis.scheme === "code-name" && mapping.byCode.size === 0) {
    throw new Error(`areaAxis (${areaAxis.axis}/code-name) が地域を 1 件も解決できません (statsDataId=${config.statsDataId})`);
  }
  if (areaAxis.scheme !== "seq-municipality" && areaAxis.scheme !== "code-name" && !hasExpectedCoverage(mapping.missingPrefectures, areaAxis.coverage)) {
    throw new Error(
      `areaAxis (${areaAxis.axis}/${areaAxis.scheme}) が ${mapping.byCode.size} 県しか解決できません。` +
        `未解決: ${mapping.missingPrefectures.slice(0, 5).join(",")}${mapping.missingPrefectures.length > 5 ? "…" : ""}` +
        (mapping.unresolved.length > 0
          ? ` / 名前が一致しないメンバー: ${mapping.unresolved.slice(0, 3).map((m) => `${m.code}=${m.name}`).join(", ")}`
          : ""),
    );
  }

  const yearOffset = "yearOffset" in areaAxis ? (areaAxis.yearOffset ?? 0) : 0;
  // 時間軸が 1 時点だけの表 (過去の年を分類軸に並べ、時間軸には調査年だけを持つ) は、時間軸の無い表と同じく年が一つに決まる
  if (yearOffset && hasTimeAxis && new Set(fetched.values.map((v) => v["@time"])).size > 1) {
    throw new Error(`areaAxis.yearOffset は時間軸が 2 時点以上ある表には書けない (statsDataId=${config.statsDataId})`);
  }
  const attr = `@${areaAxis.axis}` as const;

  const values: EstatValue[] = [];
  for (const v of fetched.values) {
    const axisCode = (v as Record<string, unknown>)[attr];
    if (typeof axisCode !== "string") continue;
    const areaCode = mapping.byCode.get(axisCode);
    if (!areaCode) continue; // 全国・地域ブロック等
    values.push({
      ...v,
      "@area": areaCode,
      "@time": yearOffset ? `${Number((v["@time"] ?? surveyYear)!.slice(0, 4)) + yearOffset}000000` : (v["@time"] ?? `${surveyYear}000000`),
    });
  }

  return { values, raw: fetched.raw, sources: fetched.sources };
}


/**
 * `bureau` の写像を取得結果に当てる。北海道の 4 管区は年ごとに足して 1 県にする。
 * 値のある管区だけを足し、4 つとも欠測なら欠測にする (`sumMembers` と同じ規則)。同じ管区・年に 2 行あれば軸の絞り忘れなので止める。
 */
export function applyBureauAxis(
  statsDataId: string,
  axis: string,
  members: readonly AreaAxisMember[],
  fetched: EstatFetchResult,
  surveyYear: string | null,
): EstatFetchResult {
  const byCode = resolveBureauAxis(members);
  const groups = new Map<string, { row: EstatValue; parts: Map<string, number | null> }>();
  for (const v of fetched.values) {
    const code = v[`@${axis}`];
    const area = code && byCode.get(code);
    if (!code || !area) continue; // 総数・上位の管区・内訳
    const time = v["@time"] ?? (surveyYear ? `${surveyYear}000000` : undefined);
    if (!time) throw new Error(`time 軸が無く TABLE_INF.SURVEY_DATE からも年を決められません (statsDataId=${statsDataId})`);
    const key = `${area}|${time}`;
    if (!groups.has(key)) groups.set(key, { row: { ...v, "@area": area, "@time": time }, parts: new Map() });
    const { parts } = groups.get(key)!;
    if (parts.has(code)) throw new Error(`bureau: ${code} の ${time} に値が 2 つある (statsDataId=${statsDataId})。分類軸の絞り忘れ`);
    parts.set(code, parseEstatValue(v.$));
  }
  const values = [...groups.values()].map(({ row, parts }) => ({ ...row, $: toEstatValue(sumMembers([...parts.values()])) }));
  return { values, raw: fetched.raw, sources: fetched.sources };
}

/**
 * `compound-name` の写像を取得結果に当てる。年・地域は名称から採るので `SURVEY_DATE` は使わない
 * (0004069480 は SURVEY_DATE が 2024 年調査、名称の時間は 2023 年の実績で、メタから補うと 1 年ずれる)。
 *
 * 県と市区町村の両方の `@area` を返す。県の行は `shapeForPrefecture`、市区町村の行は `shapeForCity`
 * (`isIngestableCityCode`) がそれぞれ選ぶ。軸全体に 47 県そろわなければ写像の誤りとして fail する。
 */
export function applyCompoundAreaAxis(
  statsDataId: string,
  areaAxis: CompoundNameAreaAxis,
  members: readonly AreaAxisMember[],
  fetched: EstatFetchResult,
  currentCityCodes: ReadonlySet<string> = new Set(fetchCities().map((c) => c.cityCode)),
  surveyYear: string | null = null,
): EstatFetchResult {
  const mapping = resolveCompoundAreaAxis(members, areaAxis, currentCityCodes, surveyYear);
  if (mapping.missingPrefectures.length > 0) {
    throw new Error(
      `areaAxis (${areaAxis.axis}/compound-name) の軸に県の行が欠ける (statsDataId=${statsDataId}): ` +
        `${mapping.missingPrefectures.slice(0, 5).join(",")}${mapping.missingPrefectures.length > 5 ? "…" : ""}`,
    );
  }
  const attr = `@${areaAxis.axis}`;
  const memberCodes = new Set(members.map((m) => m.code));
  const values: EstatValue[] = [];
  for (const v of fetched.values) {
    const axisCode = v[attr];
    if (typeof axisCode !== "string") {
      throw new Error(`compound-name: 値に ${attr} が無い (statsDataId=${statsDataId})。対象の軸を pin していないか確かめる`);
    }
    const target = mapping.byCode.get(axisCode);
    if (!target) {
      // メタに無いコードは分解できていない名称なので、全国・他の分類と同じに捨てない
      if (!memberCodes.has(axisCode)) throw new Error(`compound-name: ${attr}=${axisCode} がメタの分類一覧に無い (statsDataId=${statsDataId})`);
      continue; // 全国・他の分類
    }
    values.push({ ...v, "@area": target.area, "@time": target.time });
  }
  return { values, raw: fetched.raw, sources: fetched.sources };
}
