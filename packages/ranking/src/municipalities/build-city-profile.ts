import {
  CITY_INDUSTRY_METRICS,
  CITY_INDUSTRY_TOTAL_METRIC_KEY,
  CITY_POPULATION_PROJECTION_METRICS,
  type CityIndustryLeadersSnapshot,
  type CityProfileIndustrySection,
  type CityProfilePopulationSection,
  type CityProfileSnapshot,
} from '../types/city-profile';

import type { CityPopulationHistoryRow } from './build-city-databooks';

export interface BuildCityProfilesInput {
  /** 公開対象の全市区町村 (全国の合計もこの集合で数えるので、一部だけを渡さない) */
  areaCodes: readonly string[];
  populationMetricKey: string;
  /** 指標キー → その指標の市区町村の観測値の行 (`statsR2Key(key, "city")`) */
  observations: ReadonlyMap<string, readonly CityPopulationHistoryRow[]>;
}

type Rows = readonly CityPopulationHistoryRow[];

function rowsOf(input: BuildCityProfilesInput, key: string): Rows {
  const rows = input.observations.get(key);
  if (!rows || rows.length === 0) throw new Error(`city profile source is missing: ${key}`);
  return rows;
}

function latestYear(rows: Rows): string {
  return rows.reduce((latest, row) => (row.value !== null && row.yearCode > latest ? row.yearCode : latest), '');
}

function valuesAt(rows: Rows, yearCode: string): Map<string, number> {
  return new Map(
    rows.flatMap((row) => (row.yearCode === yearCode && row.value !== null && Number.isFinite(row.value) ? [[row.areaCode, row.value] as const] : []))
  );
}

/** 市区町村ごとの産業の構成。17 区分の和が総数と一致しない市区町村があれば止める (割合の分母が崩れるため)。 */
function buildIndustries(input: BuildCityProfilesInput): Map<string, CityProfileIndustrySection> {
  const totalRows = rowsOf(input, CITY_INDUSTRY_TOTAL_METRIC_KEY);
  const yearCode = latestYear(totalRows);
  const totals = valuesAt(totalRows, yearCode);
  const byIndustry = CITY_INDUSTRY_METRICS.map((metric) => ({ metric, values: valuesAt(rowsOf(input, metric.rankingKey), yearCode) }));
  const sum = (values: Map<string, number>) => input.areaCodes.reduce((acc, code) => acc + (values.get(code) ?? 0), 0);
  const nationalTotal = sum(totals);
  const nationalShares = byIndustry.map(({ values }) => (sum(values) / nationalTotal) * 100);

  const result = new Map<string, CityProfileIndustrySection>();
  for (const areaCode of input.areaCodes) {
    const totalEmployees = totals.get(areaCode);
    if (!totalEmployees || byIndustry.some(({ values }) => !values.has(areaCode))) continue;
    const industries = byIndustry.map(({ metric, values }, index) => {
      const employees = values.get(areaCode)!;
      return {
        industryCode: metric.industryCode,
        name: metric.name,
        rankingKey: metric.rankingKey,
        employees,
        sharePercent: (employees / totalEmployees) * 100,
        nationalSharePercent: nationalShares[index]!,
      };
    });
    const added = industries.reduce((acc, industry) => acc + industry.employees, 0);
    if (added !== totalEmployees) throw new Error(`city industries do not add up: ${areaCode} ${added} != ${totalEmployees}`);
    result.set(areaCode, {
      yearCode,
      totalEmployees,
      industries: industries.sort((a, b) => b.employees - a.employees || a.industryCode.localeCompare(b.industryCode)),
    });
  }
  return result;
}

function buildPopulations(input: BuildCityProfilesInput): Map<string, CityProfilePopulationSection> {
  const actualRows = rowsOf(input, input.populationMetricKey);
  const lastActualYear = Number(latestYear(actualRows));
  const actualByCity = new Map<string, CityProfilePopulationSection['actual']>();
  for (const row of actualRows) {
    if (row.value === null || !Number.isFinite(row.value)) continue;
    actualByCity.set(row.areaCode, [...(actualByCity.get(row.areaCode) ?? []), { year: Number(row.yearCode), value: row.value }]);
  }
  const projections = CITY_POPULATION_PROJECTION_METRICS.filter(({ year }) => year > lastActualYear).map(({ year, rankingKey }) => {
    const rows = rowsOf(input, rankingKey);
    const yearCode = latestYear(rows);
    return { year, yearCode, values: valuesAt(rows, yearCode) };
  });
  const projectionYears = new Set(projections.map((projection) => projection.yearCode));
  if (projectionYears.size !== 1) throw new Error(`city projections mix editions: ${[...projectionYears].join(', ')}`);

  const result = new Map<string, CityProfilePopulationSection>();
  for (const areaCode of input.areaCodes) {
    const actual = [...(actualByCity.get(areaCode) ?? [])].sort((a, b) => a.year - b.year);
    // 最新の国勢調査の値が無いと「何年から何%」が書けない。推計の一部の年だけがある場合も線にしない
    if (actual[actual.length - 1]?.year !== lastActualYear || projections.some(({ values }) => !values.has(areaCode))) continue;
    result.set(areaCode, {
      actual,
      projected: projections.map(({ year, values }) => ({ year, value: values.get(areaCode)! })),
      projectionYearCode: [...projectionYears][0]!,
    });
  }
  return result;
}

export function buildCityProfiles(input: BuildCityProfilesInput): Map<string, CityProfileSnapshot> {
  const industries = buildIndustries(input);
  const populations = buildPopulations(input);
  return new Map(
    input.areaCodes.map((areaCode) => [
      areaCode,
      { schemaVersion: 1, areaCode, industry: industries.get(areaCode) ?? null, population: populations.get(areaCode) ?? null },
    ])
  );
}

export const CITY_INDUSTRY_LEADERS_MIN_TOTAL_EMPLOYEES = 1000;
export const CITY_INDUSTRY_LEADERS_LIMIT = 3;

/** 産業ごとに従業者の割合が高い市区町村を選ぶ。同じ割合は市区町村コード順。 */
export function buildCityIndustryLeaders(
  entities: ReadonlyArray<{ code: string; name: string; prefectureCode: string }>,
  profiles: ReadonlyMap<string, CityProfileSnapshot>
): CityIndustryLeadersSnapshot {
  const cities = entities.flatMap((entity) => {
    const industry = profiles.get(entity.code)?.industry;
    return industry && industry.totalEmployees >= CITY_INDUSTRY_LEADERS_MIN_TOTAL_EMPLOYEES ? [{ entity, industry }] : [];
  });
  if (cities.length === 0) throw new Error('no city has enough employees for industry leaders');
  return {
    schemaVersion: 1,
    yearCode: cities[0]!.industry.yearCode,
    minTotalEmployees: CITY_INDUSTRY_LEADERS_MIN_TOTAL_EMPLOYEES,
    cityCount: cities.length,
    industries: CITY_INDUSTRY_METRICS.map((metric) => {
      const rows = cities.map(({ entity, industry }) => ({ entity, row: industry.industries.find((row) => row.industryCode === metric.industryCode)! }));
      return {
        ...metric,
        nationalSharePercent: rows[0]!.row.nationalSharePercent,
        leaders: rows
          .sort((a, b) => b.row.sharePercent - a.row.sharePercent || a.entity.code.localeCompare(b.entity.code))
          .slice(0, CITY_INDUSTRY_LEADERS_LIMIT)
          .map(({ entity, row }) => ({
            areaCode: entity.code,
            areaName: entity.name,
            prefectureCode: entity.prefectureCode,
            sharePercent: row.sharePercent,
          })),
      };
    }),
  };
}

/** 「全国より割合が高い」と書く下限。人数が少ない町では数人の差で倍率が大きく動くので、割合と人数の両方で切る。 */
const SPECIALIZED_MIN_SHARE_PERCENT = 5;
const SPECIALIZED_MIN_EMPLOYEES = 50;
const SPECIALIZED_MIN_RATIO = 1.5;

const integer = (value: number) => value.toLocaleString('ja-JP', { maximumFractionDigits: 0 });
const oneDecimal = (value: number) => value.toLocaleString('ja-JP', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 産業の節の頭の文。最も多い産業と、全国より割合が高い産業 (下限を満たすときだけ) を書く。 */
export function cityIndustryLead(section: CityProfileIndustrySection, cityShortName: string): string {
  const [largest] = section.industries;
  const specialized = section.industries
    .filter(
      (industry) =>
        industry.sharePercent >= SPECIALIZED_MIN_SHARE_PERCENT &&
        industry.employees >= SPECIALIZED_MIN_EMPLOYEES &&
        industry.sharePercent / industry.nationalSharePercent >= SPECIALIZED_MIN_RATIO
    )
    .sort((a, b) => b.sharePercent / b.nationalSharePercent - a.sharePercent / a.nationalSharePercent)[0];
  const ratioOf = (industry: CityProfileIndustrySection['industries'][number]) => oneDecimal(industry.sharePercent / industry.nationalSharePercent);
  const first = `${cityShortName}の民営事業所で働く人は${integer(section.totalEmployees)}人で、最も多いのは${largest!.name}の${oneDecimal(largest!.sharePercent)}%`;
  if (!specialized) return `${first}です。`;
  if (specialized === largest) return `${first}です。全国の割合の${ratioOf(specialized)}倍にあたります。`;
  return `${first}です。全国と比べて割合が目立って高いのは${specialized.name}で、${oneDecimal(specialized.sharePercent)}%は全国の${ratioOf(specialized)}倍です。`;
}

/** 人口の節の頭の文。最新の国勢調査から推計の最後の年までの増減を書く。 */
export function cityPopulationLead(section: CityProfilePopulationSection, cityShortName: string): string {
  const latest = section.actual[section.actual.length - 1]!;
  const last = section.projected[section.projected.length - 1]!;
  const change = ((last.value - latest.value) / latest.value) * 100;
  const size = oneDecimal(Math.abs(change));
  const comparison = size === '0.0' ? `${latest.year}年とほぼ同じ` : `${latest.year}年より${size}%${change < 0 ? '少ない' : '多い'}`;
  return `${cityShortName}の人口は${latest.year}年に${integer(latest.value)}人でした。${last.year}年は${integer(last.value)}人と推計され、${comparison}人数です。`;
}
