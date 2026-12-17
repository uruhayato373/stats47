import {
  PREFECTURE_AREA_CODES,
  PREFECTURE_AREA_CODE_RE,
  PREFECTURE_COUNT,
  to2DigitPrefCode,
} from '@stats47/area';

import {
  DISTRICT_CHANGE_ATTRIBUTION,
  DISTRICT_CHANGE_DEFINITION,
  DISTRICT_CHANGE_SOURCE_CODE_LABELS,
} from './district-change-definition';
import {
  DISTRICT_CHANGE_M1000_FILES,
  DISTRICT_CHANGE_M500_FILES,
} from './district-change-inputs';
import { mesh500BoundsFromCode } from './geo-analysis-core';

import type {
  GeoAnalysisEvidenceManifest,
  GeoAnalysisSnapshotRow,
} from './snapshot';

/**
 * 市区町村の中で人口が残る地区・推計が1人未満になる地区。
 * 500mメッシュ別将来推計人口 (m500r6-24) の区画を 2020→2050 年の変化で 5 区分に分け、原典の市町村コードで集計する。
 * 1kmメッシュ (mesh1000r6-24) は、500m を親メッシュへ足し上げた値が既存の分析の分母に戻るかの照合に使う。
 * 人口は原典の小数 4 桁を 1 万倍した整数で足し、区分の境界も整数で判定する。
 */
export const DISTRICT_CHANGE_SLUG = DISTRICT_CHANGE_DEFINITION.slug;
export const DISTRICT_CHANGE_DATA_VERSION = DISTRICT_CHANGE_DEFINITION.dataVersion;
export const DISTRICT_CHANGE_PRIMARY_METRIC_KEY =
  DISTRICT_CHANGE_DEFINITION.primaryMetricKey;
/** 区分の番号 = 配列の位置。2〜4 を合わせて「半分以下」、3〜4 を合わせて「1人未満」と数える。 */
export const DISTRICT_CHANGE_CLASS_LABELS = [
  '維持・増加',
  '減少（半減未満）',
  '半減（1人以上が残る）',
  '1人未満（0人を除く）',
  '0人（原典値）',
] as const;
/** 2020年の区画人口の規模。下限以上・次の下限未満 (人)。小さい区画ほど小さな人数の変化で区分が変わる。 */
export const DISTRICT_CHANGE_POPULATION_BANDS = [
  { label: '5人未満', min: 0 },
  { label: '5人以上20人未満', min: 5 },
  { label: '20人以上100人未満', min: 20 },
  { label: '100人以上500人未満', min: 100 },
  { label: '500人以上', min: 500 },
] as const;
/** 「半分以下」とする線を 2020 年人口の何倍に置くかの感度 (10 倍の整数で持つ)。0.5 が主指標。 */
export const DISTRICT_CHANGE_SENSITIVITY_TENTHS = [3, 4, 5, 6, 7] as const;
/** 区画がこの数に満たない市区町村は、割合を参考値とし、比べる対象にしない。 */
export const DISTRICT_CHANGE_MIN_COMPARABLE_MESHES = 20;
/** またがる区画の人口が (行の人口 + またがる区画の人口) のこの割合 (%) 以上の市区町村は、参考値にする。 */
export const DISTRICT_CHANGE_MAX_STRADDLING_SHARE = 20;
/** 複数の市町村をまとめた原典コード。市区町村の比較の対象にしない。 */
export const DISTRICT_CHANGE_NON_COMPARABLE_CODES: readonly string[] = ['07999'];
/**
 * 定義 = 区分と検証の関数・配信定義・承認済み入力・生成スクリプト (リポジトリのルートからのパス)。
 * manifest の definitionSha256 はこの順に連結した本文の SHA-256。変更後に再生成していない生成物は監査が止める。
 */
export const DISTRICT_CHANGE_DEFINITION_FILES = [
  'packages/gis/src/geo-analysis/district-change.ts',
  'packages/gis/src/geo-analysis/district-change-definition.ts',
  'packages/gis/src/geo-analysis/district-change-inputs.ts',
  'packages/gis/src/mlit-ksj/scripts/build-district-change.ts',
] as const;
/** 親の1kmメッシュとの照合で許す差 (人)。原典の小数4桁の丸めが 500m 4 区画と 1km で重なる分。 */
export const DISTRICT_CHANGE_PARENT_TOLERANCE = 0.001;
const SCALE = 10000;
const PARENT_TOLERANCE_SCALED = DISTRICT_CHANGE_PARENT_TOLERANCE * SCALE;
const DETAIL_MAX_BYTES = 5_000_000;
const CLASS_COUNT = DISTRICT_CHANGE_CLASS_LABELS.length;
const COLUMNS = [
  'meshId',
  'municipalityCode',
  'population2020',
  'population2050',
  'changeClass',
  'secrecy2050',
] as const;

export type GeoDistrictChangeClass = 0 | 1 | 2 | 3 | 4;
/** 2050年の秘匿記号。0=なし 1=秘匿メッシュ(*) 2=合算先メッシュ(@)。年齢階級別人口にだけ掛かり、総数には掛からない。 */
export type GeoDistrictChangeSecrecy = 0 | 1 | 2;
/** [meshId(9桁の2分の1地域メッシュ), municipalityCode(原典SHICODE。またがる区画は_区切り), population2020, population2050, changeClass, secrecy2050] */
export type GeoDistrictChangeMesh = readonly [
  meshId: string,
  municipalityCode: string,
  population2020: number,
  population2050: number,
  changeClass: GeoDistrictChangeClass,
  secrecy2050: GeoDistrictChangeSecrecy,
];
type ClassCounts = readonly [number, number, number, number, number];

export interface GeoDistrictChangeClassSummary {
  readonly label: string;
  readonly meshCount: number;
  readonly population2020: number;
  readonly population2050: number;
}
export interface GeoDistrictChangeGroup {
  readonly meshCount: number;
  readonly population2020: number;
  readonly population2050: number;
  readonly populationChangeRate: number | null;
  readonly classMeshCounts: ClassCounts;
  /** 半分以下になる区画 (区分 2〜4) の数の割合。 */
  readonly halvedMeshShare: number | null;
  /** 半分以下になる区画に住んでいた 2020 年人口の割合。区画の割合と並べて読む。 */
  readonly halvedPopulationShare2020: number | null;
}
export interface GeoDistrictChangeMunicipality extends GeoDistrictChangeGroup {
  /** 原典の市町村コード (2023年時点)。 */
  readonly code: string;
  /** 現行の市区町村の一覧の名称、または一覧に無い原典コードの呼び方。どちらにも無ければ null。 */
  readonly name: string | null;
  /** 一覧に無い原典コードの注 (複数市町村の合算・旧区コード)。それ以外は null。 */
  readonly note: string | null;
  /** この市区町村を含む「またがる区画」の数。相手の市区町村の行にも同じ区画を数える。 */
  readonly straddlingMeshCount: number;
  readonly straddlingPopulation2020: number;
  /** またがる区画の 2020 年人口 / (この行の人口 + またがる区画の人口)。この行に入っていない人口の目安。 */
  readonly straddlingPopulationShare2020: number | null;
  /** 比べる対象にできるか。区画が 20 以上、またがる区画の人口割合が 20% 未満、複数市町村をまとめたコードではない。 */
  readonly comparable: boolean;
}
export interface GeoDistrictChangeBand {
  readonly label: string;
  readonly meshCount: number;
  readonly halvedMeshCount: number;
  readonly halvedMeshShare: number | null;
  readonly population2020: number;
}
export interface GeoDistrictChangeSensitivity {
  /** 「半分以下」とする線 (2050 年人口 ≦ 2020 年人口 × ratio。1 人未満は常に含む)。 */
  readonly ratio: number;
  readonly meshCount: number;
  readonly meshShare: number | null;
  /** 線の下に入る区画の 2020 年人口。 */
  readonly population2020: number;
  /** 線の下に入る区画に住む 2020 年人口の割合 (主指標と同じ読み方)。 */
  readonly populationShare: number | null;
}
export interface GeoDistrictChangeConservation {
  readonly parentMeshCount: number;
  readonly parentPopulation2020: number;
  readonly parentPopulation2050: number;
  readonly maxParentDifference2020: number;
  readonly maxParentDifference2050: number;
  readonly parentMatches: boolean;
  readonly classSumMatches: boolean;
  readonly municipalitySumMatches: boolean;
}
export interface GeoDistrictChangeSummary {
  readonly meshCount: number;
  readonly population2020: number;
  readonly population2050: number;
  readonly populationChangeRate: number | null;
  readonly classes: readonly GeoDistrictChangeClassSummary[];
  readonly halvedMeshCount: number;
  readonly halvedMeshShare: number | null;
  readonly halvedPopulationShare2020: number | null;
  readonly belowOneMeshShare: number | null;
  readonly zeroPopulationMeshShare: number | null;
  readonly maintainedMeshShare: number | null;
  readonly populationBands: readonly GeoDistrictChangeBand[];
  readonly sensitivity: readonly GeoDistrictChangeSensitivity[];
  readonly secrecyMeshCount2050: number;
  readonly municipalityCount: number;
  readonly conservation: GeoDistrictChangeConservation;
}
export interface GeoDistrictChangePrefDetail {
  readonly schemaVersion: 1;
  readonly slug: typeof DISTRICT_CHANGE_SLUG;
  readonly generatedAt: string;
  readonly areaCode: string;
  readonly areaName: string;
  readonly meshMethod: 'mesh-code-hierarchy';
  readonly columns: typeof COLUMNS;
  readonly meshes: readonly GeoDistrictChangeMesh[];
  readonly municipalities: readonly GeoDistrictChangeMunicipality[];
  /** 2つ以上の市区町村にまたがる区画。どの市区町村の行にも入れない。 */
  readonly straddling: GeoDistrictChangeGroup;
  readonly summary: GeoDistrictChangeSummary;
}
/** 全国の集計。manifest に置き、県詳細からの再計算と一致することを監査する。 */
export interface GeoDistrictChangeNational {
  readonly meshCount: number;
  readonly population2020: number;
  readonly population2050: number;
  readonly classes: readonly GeoDistrictChangeClassSummary[];
  readonly halvedMeshCount: number;
  readonly halvedMeshShare: number | null;
  readonly halvedPopulationShare2020: number | null;
  readonly populationBands: readonly GeoDistrictChangeBand[];
  /** 線の引き方ごとの全国の割合と、割合が高い順の上位 3 県。 */
  readonly sensitivity: readonly (GeoDistrictChangeSensitivity & {
    readonly topAreaCodes: readonly string[];
  })[];
  /** 線の引き方ごとの県別の割合 (%)。県コード順。meshShares の並びは sensitivity の ratio と同じ。 */
  readonly sensitivityByArea: readonly {
    readonly areaCode: string;
    readonly meshShares: readonly (number | null)[];
    readonly populationShares: readonly (number | null)[];
  }[];
  /** 県別の「半分以下になる区画に住む人口の割合 (主指標)」と「人口増減率」の順位相関 (スピアマン)。 */
  readonly rankCorrelationWithPopulationChange: number;
  /** 県別の「半分以下になる区画の割合」と「半分以下になる区画に住む人口の割合」の順位相関 (スピアマン)。 */
  readonly rankCorrelationMeshVsPopulationShare: number;
}

export interface DistrictChangeSourceCell {
  readonly meshId: string;
  readonly municipalityCode: string;
  readonly population2020: number;
  readonly population2050: number;
  readonly secrecy2050: '*' | '@' | null;
}
export interface DistrictChangeParentCell {
  readonly meshId: string;
  readonly population2020: number;
  readonly population2050: number;
}

const record = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const exactKeys = (x: Record<string, unknown>, keys: readonly string[]) =>
  Object.keys(x).length === keys.length && keys.every((k) => k in x);
const count = (x: unknown): x is number =>
  typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sha = (x: unknown): x is string =>
  typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const timestamp = (x: unknown): x is string =>
  typeof x === 'string' &&
  /^\d{4}-\d{2}-\d{2}T/.test(x) &&
  Number.isFinite(Date.parse(x));
const unscale = (value: number) => value / SCALE;
const round2 = (x: number) => Math.round(x * 100) / 100;
const share = (numerator: number, denominator: number) =>
  denominator > 0 ? round2((numerator / denominator) * 100) : null;
const changeRate = (from: number, to: number) =>
  from > 0 ? round2(((to - from) / from) * 100) : null;

/** 原典の小数4桁の人口を1万倍の整数にする。小数5桁目以下がある値・負の値は null。 */
export function districtChangeScaled(population: unknown): number | null {
  if (typeof population !== 'number' || !Number.isFinite(population) || population < 0)
    return null;
  const scaled = Math.round(population * SCALE);
  return Math.abs(population * SCALE - scaled) <= 1e-3 ? scaled : null;
}

/**
 * 2020→2050年の変化の区分 (1万倍の整数で判定)。上から順に当てはめる。
 * 4=2050年が0人 / 3=0人を超え1人未満 / 2=2050年が2020年の半分以下 / 1=2020年を下回る / 0=維持・増加。
 */
export function districtChangeClass(
  population2020Scaled: number,
  population2050Scaled: number
): GeoDistrictChangeClass {
  if (population2050Scaled === 0) return 4;
  if (population2050Scaled < SCALE) return 3;
  if (population2050Scaled * 2 <= population2020Scaled) return 2;
  if (population2050Scaled < population2020Scaled) return 1;
  return 0;
}

/** 線を 2020 年人口の tenths/10 倍に置いたとき「以下」に入るか。1 人未満は線に関係なく入る (0.5 倍は主指標と同じ)。 */
export function districtChangeBelowRatio(
  population2020Scaled: number,
  population2050Scaled: number,
  tenths: number
): boolean {
  return (
    population2050Scaled < SCALE ||
    population2050Scaled * 10 <= population2020Scaled * tenths
  );
}

/** 2020年の区画人口の規模 (DISTRICT_CHANGE_POPULATION_BANDS の位置)。 */
export function districtChangePopulationBand(population2020Scaled: number): number {
  let band = 0;
  DISTRICT_CHANGE_POPULATION_BANDS.forEach((item, index) => {
    if (population2020Scaled >= item.min * SCALE) band = index;
  });
  return band;
}

/** 9桁の2分の1地域メッシュコードの境界 [西, 南, 東, 北] (度)。日本の範囲外・不正なコードは null。 */
export function districtChangeMeshBounds(
  code: string
): readonly [number, number, number, number] | null {
  // 2次メッシュの区画番号は0〜7。境界の算出は共通の mesh500BoundsFromCode を使う。
  if (!/^\d{4}[0-7]{2}\d{2}[1-4]$/.test(code)) return null;
  const bounds = mesh500BoundsFromCode(code);
  if (!bounds) return null;
  const [west, south] = bounds;
  return west >= 122 && west < 154 && south >= 20 && south < 46 ? bounds : null;
}

/** 2つ以上の市区町村にまたがる区画か (原典のSHICODEが「31201_31329」のように連結されている)。 */
export function isStraddlingMunicipalityCode(code: string): boolean {
  return code.includes('_');
}

interface GroupAccumulator {
  meshCount: number;
  population2020: number;
  population2050: number;
  halvedPopulation2020: number;
  classMeshCounts: [number, number, number, number, number];
}
const emptyGroup = (): GroupAccumulator => ({
  meshCount: 0,
  population2020: 0,
  population2050: 0,
  halvedPopulation2020: 0,
  classMeshCounts: [0, 0, 0, 0, 0],
});
const halvedCount = (counts: readonly number[]) => counts[2]! + counts[3]! + counts[4]!;
const toGroup = (group: GroupAccumulator): GeoDistrictChangeGroup => ({
  meshCount: group.meshCount,
  population2020: unscale(group.population2020),
  population2050: unscale(group.population2050),
  populationChangeRate: changeRate(group.population2020, group.population2050),
  classMeshCounts: group.classMeshCounts,
  halvedMeshShare: share(halvedCount(group.classMeshCounts), group.meshCount),
  halvedPopulationShare2020: share(group.halvedPopulation2020, group.population2020),
});
const toBand = (label: string, band: readonly [number, number, number]) => ({
  label,
  meshCount: band[0],
  halvedMeshCount: band[1],
  halvedMeshShare: share(band[1], band[0]),
  population2020: unscale(band[2]),
});

/**
 * メッシュ行から、配信する集計 (区分・市区町村・またがり・人口規模・線の感度・県合計) を決定的に再計算する。
 * 生成と配信JSONの検証の両方がこの関数を使う。行の形が不正なら null。
 */
export function summarizeDistrictChange(
  meshes: readonly (readonly unknown[])[],
  prefCode2: string
) {
  const classes = DISTRICT_CHANGE_CLASS_LABELS.map(() => emptyGroup());
  const municipalities = new Map<string, GroupAccumulator>();
  /** 市区町村ごとの、その市区町村を含む「またがる区画」の [数, 2020年人口]。 */
  const straddlingBy = new Map<string, [number, number]>();
  const straddling = emptyGroup();
  const total = emptyGroup();
  const bands = DISTRICT_CHANGE_POPULATION_BANDS.map(() => [0, 0, 0] as [number, number, number]);
  const sensitivity = DISTRICT_CHANGE_SENSITIVITY_TENTHS.map(() => [0, 0] as [number, number]);
  const parents = new Set<string>();
  const ids = new Set<string>();
  let secrecyMeshCount2050 = 0;
  let previousId = '';
  for (const row of meshes) {
    if (!Array.isArray(row) || row.length !== COLUMNS.length) return null;
    const [meshId, code, population2020, population2050, changeClass, secrecy] =
      row as unknown[];
    const p2020 = districtChangeScaled(population2020);
    const p2050 = districtChangeScaled(population2050);
    if (
      typeof meshId !== 'string' ||
      !districtChangeMeshBounds(meshId) ||
      // 並びはメッシュコードの昇順。同じ区画が2回出ることも、並びの乱れも拒否する。
      meshId <= previousId ||
      ids.has(meshId) ||
      typeof code !== 'string' ||
      !/^\d{5}(?:_\d{5})*$/.test(code) ||
      !code.split('_').every((part) => part.startsWith(prefCode2)) ||
      p2020 === null ||
      p2050 === null ||
      // 原典は2020年に人口がある区画だけを収録する。0人の区画は増減を定義できない。
      p2020 <= 0 ||
      changeClass !== districtChangeClass(p2020, p2050) ||
      (secrecy !== 0 && secrecy !== 1 && secrecy !== 2)
    )
      return null;
    previousId = meshId;
    ids.add(meshId);
    parents.add(meshId.slice(0, 8));
    if (secrecy !== 0) secrecyMeshCount2050 += 1;
    const klass = districtChangeClass(p2020, p2050);
    const halved = klass >= 2;
    let group = straddling;
    if (isStraddlingMunicipalityCode(code)) {
      for (const part of new Set(code.split('_'))) {
        const entry = straddlingBy.get(part) ?? [0, 0];
        entry[0] += 1;
        entry[1] += p2020;
        straddlingBy.set(part, entry);
      }
    } else {
      group = municipalities.get(code) ?? emptyGroup();
      municipalities.set(code, group);
    }
    for (const target of [total, classes[klass]!, group]) {
      target.meshCount += 1;
      target.population2020 += p2020;
      target.population2050 += p2050;
      if (halved) target.halvedPopulation2020 += p2020;
      target.classMeshCounts[klass] += 1;
    }
    const band = bands[districtChangePopulationBand(p2020)]!;
    band[0] += 1;
    if (halved) band[1] += 1;
    band[2] += p2020;
    DISTRICT_CHANGE_SENSITIVITY_TENTHS.forEach((tenths, index) => {
      if (districtChangeBelowRatio(p2020, p2050, tenths)) {
        sensitivity[index]![0] += 1;
        sensitivity[index]![1] += p2020;
      }
    });
  }
  return {
    total,
    classes,
    municipalities: [...municipalities.entries()].sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0
    ),
    straddlingBy,
    straddling,
    bands,
    sensitivity,
    parentMeshCount: parents.size,
    secrecyMeshCount2050,
  };
}

/** 500m を親の1kmメッシュへ足し上げ、1kmメッシュの値と照合する。過不足・許容差超えは例外。 */
export function reconcileDistrictChangeParents(
  cells: readonly DistrictChangeSourceCell[],
  parents: readonly DistrictChangeParentCell[],
  areaCode: string
) {
  const children = new Map<string, [number, number]>();
  for (const cell of cells) {
    const key = cell.meshId.slice(0, 8);
    const sum = children.get(key) ?? [0, 0];
    sum[0] += districtChangeScaled(cell.population2020) ?? Number.NaN;
    sum[1] += districtChangeScaled(cell.population2050) ?? Number.NaN;
    children.set(key, sum);
  }
  const parentSums = new Map<string, [number, number]>();
  for (const parent of parents) {
    if (!/^\d{8}$/.test(parent.meshId))
      throw new Error(`${areaCode}: 1kmメッシュコード不正 ${parent.meshId}`);
    const p2020 = districtChangeScaled(parent.population2020);
    const p2050 = districtChangeScaled(parent.population2050);
    if (p2020 === null || p2050 === null)
      throw new Error(`${areaCode}: 1kmメッシュ人口が不正 ${parent.meshId}`);
    const sum = parentSums.get(parent.meshId) ?? [0, 0];
    sum[0] += p2020;
    sum[1] += p2050;
    parentSums.set(parent.meshId, sum);
  }
  const onlyChildren = [...children.keys()].filter((key) => !parentSums.has(key));
  const onlyParents = [...parentSums.keys()].filter((key) => !children.has(key));
  if (onlyChildren.length > 0 || onlyParents.length > 0)
    throw new Error(
      `${areaCode}: 親メッシュの過不足 500mのみ=${onlyChildren.length} 1kmのみ=${onlyParents.length}`
    );
  let total2020 = 0;
  let total2050 = 0;
  let max2020 = 0;
  let max2050 = 0;
  for (const [key, parent] of parentSums) {
    const child = children.get(key)!;
    const d2020 = Math.abs(child[0] - parent[0]);
    const d2050 = Math.abs(child[1] - parent[1]);
    if (!(d2020 <= PARENT_TOLERANCE_SCALED) || !(d2050 <= PARENT_TOLERANCE_SCALED))
      throw new Error(
        `${areaCode}: 親メッシュ ${key} の人口が500mの合計と一致しない (2020差=${unscale(d2020)} 2050差=${unscale(d2050)})`
      );
    total2020 += parent[0];
    total2050 += parent[1];
    max2020 = Math.max(max2020, d2020);
    max2050 = Math.max(max2050, d2050);
  }
  return {
    parentMeshCount: parentSums.size,
    parentPopulation2020: unscale(total2020),
    parentPopulation2050: unscale(total2050),
    maxParentDifference2020: unscale(max2020),
    maxParentDifference2050: unscale(max2050),
  };
}

type Recomputed = NonNullable<ReturnType<typeof summarizeDistrictChange>>;

/** 市区町村の行。名称は現行の一覧、無ければ原典コードの呼び方 (合算・旧区コードには注を付ける)。 */
function municipalityRows(
  s: Recomputed,
  nameOf: (code: string) => string | null
): GeoDistrictChangeMunicipality[] {
  return s.municipalities.map(([code, group]) => {
    const [straddlingMeshCount, straddlingPopulation] = s.straddlingBy.get(code) ?? [0, 0];
    const source = DISTRICT_CHANGE_SOURCE_CODE_LABELS[code];
    return {
      code,
      name: nameOf(code) ?? source?.name ?? null,
      note: source?.note ?? null,
      ...toGroup(group),
      straddlingMeshCount,
      straddlingPopulation2020: unscale(straddlingPopulation),
      straddlingPopulationShare2020: share(
        straddlingPopulation,
        group.population2020 + straddlingPopulation
      ),
      comparable:
        group.meshCount >= DISTRICT_CHANGE_MIN_COMPARABLE_MESHES &&
        // またがる区画の人口 / (行の人口 + またがる区画の人口) が 20% 以上 (整数で判定)
        straddlingPopulation * 100 <
          DISTRICT_CHANGE_MAX_STRADDLING_SHARE * (group.population2020 + straddlingPopulation) &&
        !DISTRICT_CHANGE_NON_COMPARABLE_CODES.includes(code),
    };
  });
}

function summaryOf(
  s: Recomputed,
  parent: Omit<
    GeoDistrictChangeConservation,
    'parentMatches' | 'classSumMatches' | 'municipalitySumMatches'
  >
): GeoDistrictChangeSummary {
  const halved = halvedCount(s.total.classMeshCounts);
  const sumOf = (groups: readonly GroupAccumulator[]) =>
    groups.reduce(
      (sum, g) => [sum[0] + g.meshCount, sum[1] + g.population2020, sum[2] + g.population2050],
      [0, 0, 0]
    );
  const matches = (sum: readonly number[]) =>
    sum[0] === s.total.meshCount &&
    sum[1] === s.total.population2020 &&
    sum[2] === s.total.population2050;
  const nearTotal = (parentPopulation: number, total: number) =>
    Math.abs((districtChangeScaled(parentPopulation) ?? Number.NaN) - total) <=
    PARENT_TOLERANCE_SCALED * parent.parentMeshCount;
  return {
    meshCount: s.total.meshCount,
    population2020: unscale(s.total.population2020),
    population2050: unscale(s.total.population2050),
    populationChangeRate: changeRate(s.total.population2020, s.total.population2050),
    classes: s.classes.map((group, index) => ({
      label: DISTRICT_CHANGE_CLASS_LABELS[index]!,
      meshCount: group.meshCount,
      population2020: unscale(group.population2020),
      population2050: unscale(group.population2050),
    })),
    halvedMeshCount: halved,
    halvedMeshShare: share(halved, s.total.meshCount),
    halvedPopulationShare2020: share(s.total.halvedPopulation2020, s.total.population2020),
    belowOneMeshShare: share(
      s.classes[3]!.meshCount + s.classes[4]!.meshCount,
      s.total.meshCount
    ),
    zeroPopulationMeshShare: share(s.classes[4]!.meshCount, s.total.meshCount),
    maintainedMeshShare: share(s.classes[0]!.meshCount, s.total.meshCount),
    populationBands: s.bands.map((band, index) =>
      toBand(DISTRICT_CHANGE_POPULATION_BANDS[index]!.label, band)
    ),
    sensitivity: DISTRICT_CHANGE_SENSITIVITY_TENTHS.map((tenths, index) => ({
      ratio: tenths / 10,
      meshCount: s.sensitivity[index]![0],
      meshShare: share(s.sensitivity[index]![0], s.total.meshCount),
      population2020: unscale(s.sensitivity[index]![1]),
      populationShare: share(s.sensitivity[index]![1], s.total.population2020),
    })),
    secrecyMeshCount2050: s.secrecyMeshCount2050,
    municipalityCount: s.municipalities.length,
    conservation: {
      ...parent,
      parentMatches:
        parent.parentMeshCount === s.parentMeshCount &&
        parent.maxParentDifference2020 <= DISTRICT_CHANGE_PARENT_TOLERANCE &&
        parent.maxParentDifference2050 <= DISTRICT_CHANGE_PARENT_TOLERANCE &&
        nearTotal(parent.parentPopulation2020, s.total.population2020) &&
        nearTotal(parent.parentPopulation2050, s.total.population2050),
      classSumMatches: matches(sumOf(s.classes)),
      municipalitySumMatches: matches(
        sumOf([...s.municipalities.map(([, group]) => group), s.straddling])
      ),
    },
  };
}

/** 入力を書き換えずに県別の途中artifactを組み立てる。不正な区画・重複・親メッシュ不一致は例外。 */
export function buildDistrictChangePrefDetail(input: {
  readonly generatedAt: string;
  readonly areaCode: string;
  readonly areaName: string;
  readonly cells: readonly DistrictChangeSourceCell[];
  readonly parents: readonly DistrictChangeParentCell[];
  readonly municipalityNames: ReadonlyMap<string, string>;
}): GeoDistrictChangePrefDetail {
  const { areaCode } = input;
  if (!PREFECTURE_AREA_CODE_RE.test(areaCode))
    throw new Error(`都道府県コード不正: ${areaCode}`);
  if (input.cells.length === 0) throw new Error(`${areaCode}: 500mメッシュが空`);
  const meshes: GeoDistrictChangeMesh[] = [...input.cells]
    .sort((a, b) => (a.meshId < b.meshId ? -1 : a.meshId > b.meshId ? 1 : 0))
    .map((cell) => {
      const p2020 = districtChangeScaled(cell.population2020);
      const p2050 = districtChangeScaled(cell.population2050);
      if (p2020 === null || p2050 === null)
        throw new Error(`${areaCode}: 人口が不正 ${cell.meshId}`);
      if (cell.secrecy2050 !== null && cell.secrecy2050 !== '*' && cell.secrecy2050 !== '@')
        throw new Error(`${areaCode}: 未知の秘匿記号 ${String(cell.secrecy2050)}`);
      return [
        cell.meshId,
        cell.municipalityCode,
        unscale(p2020),
        unscale(p2050),
        districtChangeClass(p2020, p2050),
        cell.secrecy2050 === '*' ? 1 : cell.secrecy2050 === '@' ? 2 : 0,
      ];
    });
  const summary = summarizeDistrictChange(meshes, to2DigitPrefCode(areaCode));
  if (!summary)
    throw new Error(
      `${areaCode}: 500mメッシュ行が契約に合わない (コード・重複・市町村コード・2020年人口0のいずれか)`
    );
  const parent = reconcileDistrictChangeParents(input.cells, input.parents, areaCode);
  if (parent.parentMeshCount !== summary.parentMeshCount)
    throw new Error(`${areaCode}: 親メッシュ数不一致`);
  return {
    schemaVersion: 1,
    slug: DISTRICT_CHANGE_SLUG,
    generatedAt: input.generatedAt,
    areaCode,
    areaName: input.areaName,
    meshMethod: 'mesh-code-hierarchy',
    columns: COLUMNS,
    meshes,
    municipalities: municipalityRows(
      summary,
      (code) => input.municipalityNames.get(code) ?? null
    ),
    straddling: toGroup(summary.straddling),
    summary: summaryOf(summary, parent),
  };
}

/**
 * 県別途中artifactを検証する。メッシュ行から区分・市区町村・人口規模・線の感度・県合計を再計算して配信値と
 * 完全一致を要求し、1kmメッシュの合計との照合が許容差に収まることを確かめる (manifest・集計行との突合は呼び出し側)。
 */
export function parseGeoDistrictChangePrefDetail(
  value: unknown,
  expectedAreaCode: string
): GeoDistrictChangePrefDetail | null {
  if (
    !record(value) ||
    !exactKeys(value, [
      'schemaVersion',
      'slug',
      'generatedAt',
      'areaCode',
      'areaName',
      'meshMethod',
      'columns',
      'meshes',
      'municipalities',
      'straddling',
      'summary',
    ]) ||
    value.schemaVersion !== 1 ||
    value.slug !== DISTRICT_CHANGE_SLUG ||
    !PREFECTURE_AREA_CODE_RE.test(expectedAreaCode) ||
    value.areaCode !== expectedAreaCode ||
    !timestamp(value.generatedAt) ||
    typeof value.areaName !== 'string' ||
    !value.areaName.trim() ||
    value.meshMethod !== 'mesh-code-hierarchy' ||
    !same(value.columns, COLUMNS) ||
    !Array.isArray(value.meshes) ||
    value.meshes.length === 0 ||
    !Array.isArray(value.municipalities) ||
    !record(value.summary) ||
    !record(value.summary.conservation)
  )
    return null;
  const recomputed = summarizeDistrictChange(
    value.meshes as readonly (readonly unknown[])[],
    to2DigitPrefCode(expectedAreaCode)
  );
  if (!recomputed) return null;
  // 現行の一覧からの名称は文字列か null を許す。一覧に無い原典コードの呼び方と注は、定義と一致させる。
  const names = new Map<string, string | null>();
  for (const row of value.municipalities) {
    if (!record(row) || typeof row.code !== 'string') return null;
    if (row.name !== null && (typeof row.name !== 'string' || row.name.trim() === ''))
      return null;
    const source = DISTRICT_CHANGE_SOURCE_CODE_LABELS[row.code];
    if (source && row.name !== source.name) return null;
    names.set(row.code, row.name as string | null);
  }
  const conservation = value.summary.conservation;
  const parent = {
    parentMeshCount: conservation.parentMeshCount,
    parentPopulation2020: conservation.parentPopulation2020,
    parentPopulation2050: conservation.parentPopulation2050,
    maxParentDifference2020: conservation.maxParentDifference2020,
    maxParentDifference2050: conservation.maxParentDifference2050,
  };
  if (
    !count(parent.parentMeshCount) ||
    districtChangeScaled(parent.parentPopulation2020) === null ||
    districtChangeScaled(parent.parentPopulation2050) === null ||
    districtChangeScaled(parent.maxParentDifference2020) === null ||
    districtChangeScaled(parent.maxParentDifference2050) === null
  )
    return null;
  const expected = {
    // 名称は配信値を使う。原典コードの呼び方は上で定義と照合済みなので、municipalityRows の補完と食い違わない。
    municipalities: municipalityRows(recomputed, (code) => names.get(code) ?? null),
    straddling: toGroup(recomputed.straddling),
    summary: summaryOf(recomputed, parent as Parameters<typeof summaryOf>[1]),
  };
  const c = expected.summary.conservation;
  if (
    !c.parentMatches ||
    !c.classSumMatches ||
    !c.municipalitySumMatches ||
    !same(value.municipalities, expected.municipalities) ||
    !same(value.straddling, expected.straddling) ||
    !same(value.summary, expected.summary)
  )
    return null;
  return value as unknown as GeoDistrictChangePrefDetail;
}

/** 県詳細から、集計行 (item.json の rows[].values) に入る値を作る。 */
export function districtChangeAggregateValues(
  detail: GeoDistrictChangePrefDetail
): Record<string, number | null> {
  const s = detail.summary;
  return {
    halvedMeshShare: s.halvedMeshShare,
    halvedPopulationShare2020: s.halvedPopulationShare2020,
    belowOneMeshShare: s.belowOneMeshShare,
    zeroPopulationMeshShare: s.zeroPopulationMeshShare,
    maintainedMeshShare: s.maintainedMeshShare,
    inhabitedMeshCount: s.meshCount,
    population2020: s.population2020,
    population2050: s.population2050,
    populationChangeRate: s.populationChangeRate,
    municipalityCount: s.municipalityCount,
  };
}

/** 配信summaryと集計行(item.json)の数値対応。manifestでのSHA照合の後に呼ぶ。 */
export function assertGeoDistrictChangeConservation(
  detail: GeoDistrictChangePrefDetail,
  row: GeoAnalysisSnapshotRow | undefined
): void {
  const expected = districtChangeAggregateValues(detail);
  if (
    !row ||
    row.areaCode !== detail.areaCode ||
    row.areaName !== detail.areaName ||
    !same(Object.keys(row.values).sort(), Object.keys(expected).sort()) ||
    Object.entries(expected).some(([key, value]) => row.values[key] !== value)
  )
    throw new Error(`${detail.areaCode}: DistrictChange detail/aggregate conservation failed`);
}

/** 同じ値に平均の順位を付ける (小さい順に 1 から)。 */
function averageRanks(values: readonly number[]): number[] {
  const order = values.map((_, index) => index).sort((a, b) => values[a]! - values[b]!);
  const ranks = new Array<number>(values.length).fill(0);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && values[order[j + 1]!] === values[order[i]!]) j += 1;
    for (let k = i; k <= j; k += 1) ranks[order[k]!] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return ranks;
}

/** スピアマンの順位相関係数 (小数 2 桁)。 */
export function districtChangeRankCorrelation(
  a: readonly number[],
  b: readonly number[]
): number {
  const ra = averageRanks(a);
  const rb = averageRanks(b);
  const mean = (xs: readonly number[]) => xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const ma = mean(ra);
  const mb = mean(rb);
  let covariance = 0;
  let va = 0;
  let vb = 0;
  for (let i = 0; i < ra.length; i += 1) {
    covariance += (ra[i]! - ma) * (rb[i]! - mb);
    va += (ra[i]! - ma) ** 2;
    vb += (rb[i]! - mb) ** 2;
  }
  return round2(covariance / Math.sqrt(va * vb));
}

/** 県詳細 (県コード順) から全国の集計を作る。生成と監査が同じ関数を使い、manifest の値と完全一致を要求する。 */
export function summarizeDistrictChangeNational(
  details: readonly GeoDistrictChangePrefDetail[]
): GeoDistrictChangeNational {
  const scaled = (value: number) => districtChangeScaled(value) ?? Number.NaN;
  const classes = DISTRICT_CHANGE_CLASS_LABELS.map(() => [0, 0, 0]);
  const bands = DISTRICT_CHANGE_POPULATION_BANDS.map(() => [0, 0, 0] as [number, number, number]);
  const sensitivity = DISTRICT_CHANGE_SENSITIVITY_TENTHS.map(() => [0, 0] as [number, number]);
  let meshCount = 0;
  let population2020 = 0;
  let population2050 = 0;
  let halvedPopulation2020 = 0;
  for (const detail of details) {
    const s = detail.summary;
    meshCount += s.meshCount;
    population2020 += scaled(s.population2020);
    population2050 += scaled(s.population2050);
    s.classes.forEach((row, index) => {
      classes[index]![0]! += row.meshCount;
      classes[index]![1]! += scaled(row.population2020);
      classes[index]![2]! += scaled(row.population2050);
      if (index >= 2) halvedPopulation2020 += scaled(row.population2020);
    });
    s.populationBands.forEach((row, index) => {
      bands[index]![0] += row.meshCount;
      bands[index]![1] += row.halvedMeshCount;
      bands[index]![2] += scaled(row.population2020);
    });
    s.sensitivity.forEach((row, index) => {
      sensitivity[index]![0] += row.meshCount;
      sensitivity[index]![1] += scaled(row.population2020);
    });
  }
  const halved = classes[2]![0]! + classes[3]![0]! + classes[4]![0]!;
  return {
    meshCount,
    population2020: unscale(population2020),
    population2050: unscale(population2050),
    classes: classes.map((row, index) => ({
      label: DISTRICT_CHANGE_CLASS_LABELS[index]!,
      meshCount: row[0]!,
      population2020: unscale(row[1]!),
      population2050: unscale(row[2]!),
    })),
    halvedMeshCount: halved,
    halvedMeshShare: share(halved, meshCount),
    halvedPopulationShare2020: share(halvedPopulation2020, population2020),
    populationBands: bands.map((band, index) =>
      toBand(DISTRICT_CHANGE_POPULATION_BANDS[index]!.label, band)
    ),
    sensitivity: DISTRICT_CHANGE_SENSITIVITY_TENTHS.map((tenths, index) => ({
      ratio: tenths / 10,
      meshCount: sensitivity[index]![0],
      meshShare: share(sensitivity[index]![0], meshCount),
      population2020: unscale(sensitivity[index]![1]),
      populationShare: share(sensitivity[index]![1], population2020),
      // 人口の割合が高い順の上位 3 県。同じ値は県コード順。
      topAreaCodes: [...details]
        .sort(
          (a, b) =>
            (b.summary.sensitivity[index]!.populationShare ?? -1) -
              (a.summary.sensitivity[index]!.populationShare ?? -1) ||
            (a.areaCode < b.areaCode ? -1 : 1)
        )
        .slice(0, 3)
        .map((detail) => detail.areaCode),
    })),
    sensitivityByArea: details.map((detail) => ({
      areaCode: detail.areaCode,
      meshShares: detail.summary.sensitivity.map((row) => row.meshShare),
      populationShares: detail.summary.sensitivity.map((row) => row.populationShare),
    })),
    rankCorrelationWithPopulationChange: districtChangeRankCorrelation(
      details.map((detail) => detail.summary.halvedPopulationShare2020 ?? 0),
      details.map((detail) => detail.summary.populationChangeRate ?? 0)
    ),
    rankCorrelationMeshVsPopulationShare: districtChangeRankCorrelation(
      details.map((detail) => detail.summary.halvedMeshShare ?? 0),
      details.map((detail) => detail.summary.halvedPopulationShare2020 ?? 0)
    ),
  };
}

/**
 * 全国の集計から作る注意点。県の並びを断定しないための文で、数値はすべて集計から入れる。
 * item.json の caveats は「配信定義の注意点 + この関数の文」と一致することを監査する。
 */
export function districtChangeComputedCaveats(
  national: GeoDistrictChangeNational,
  areaNames: ReadonlyMap<string, string>
): string[] {
  const percent = (value: number | null) => (value === null ? '—' : `${value.toFixed(1)}%`);
  const name = (code: string) => areaNames.get(code) ?? code;
  const leaders = national.sensitivity.map((row) => name(row.topAreaCodes[0]!));
  const lines = national.sensitivity
    .map((row, index) => `${row.ratio}倍は${leaders[index]}`)
    .join('、');
  const main = national.sensitivity.find((row) => row.ratio === 0.5);
  const first = national.populationBands[0]!;
  const last = national.populationBands[national.populationBands.length - 1]!;
  return [
    `県の並びは「半分以下」の線の引き方で入れ替わる。線を2020年人口の0.3〜0.7倍の間で動かすと、そこに住む人口の割合が最も高い県は${lines}になる。0.5倍の上位は${(main?.topAreaCodes ?? []).map(name).join('・')}で、最大・最小の県を1つに断定しない。線の下に入れる区画は、1人未満になる区画を常に含む。県ごとの値は、県を選ぶと地図の下の感度の表で確かめられる`,
    `全国では、人口が半分以下になる区画は区画の${percent(national.halvedMeshShare)}だが、そこに住んでいた2020年人口は全体の${percent(national.halvedPopulationShare2020)}。人口の少ない区画に変化が集まるためで、区画の割合を人口の割合と読み替えない。区画ごとの差は、2020年の年齢構成と、試算の手順（無居住化処理・市区町村の人口に合わせる総和調整）から出る。2020年の人口が${first.label}の区画では${percent(first.halvedMeshShare)}、${last.label}の区画では${percent(last.halvedMeshShare)}が半分以下になる`,
    `県の順位と主指標には、半分以下になる区画に住む人口の割合（2020年人口）を使う。区画の割合との県の順位の相関係数（スピアマン）は${national.rankCorrelationMeshVsPopulationShare.toFixed(2)}で、区画の割合は人口の少ない区画の多さに左右されるため、並べ替えには使わない。人口の割合と県の人口増減率との順位の相関係数は${national.rankCorrelationWithPopulationChange.toFixed(2)}で、増減率が低い県ほど割合が高い傾向がある。ただし割合は県の増減率そのものではなく、半分以下になる区画に住む人口を数えた値で、人口減少率が高いことと読み替えない`,
  ];
}

const STAGE_GRAPH = [
  ['population-mesh', 'source', 'calculation-input', 'ksj-population-mesh-500m'],
  ['parent-population-mesh', 'source', 'calculation-input', 'ipss-population-mesh-1km'],
  [
    'district-change-classification',
    'spatial-operation',
    'derived',
    'population-mesh',
    'parent-population-mesh',
  ],
  ['prefecture-aggregate', 'aggregate', 'aggregate', 'district-change-classification'],
] as const;
/** 段階ごとの県別artifactの件数が何を数えるか (500m区画 / 親の1kmメッシュ / 区分した500m区画)。 */
export const DISTRICT_CHANGE_STAGE_IDS = STAGE_GRAPH.map((stage) => stage[0]);
const artifact = (x: unknown): x is Record<string, unknown> =>
  record(x) &&
  typeof x.key === 'string' &&
  sha(x.sha256) &&
  count(x.bytes) &&
  x.bytes > 0 &&
  count(x.recordCount);
const sumRecords = (files: readonly (readonly [string, number, string, number])[]) =>
  files.reduce((sum, file) => sum + file[3], 0);
const percentOrNull = (x: unknown) =>
  x === null || (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 100);

/** manifest の全国の集計の形。数値そのものは監査が県詳細から再計算して照合する。 */
function isNational(value: unknown, meshes: number): value is GeoDistrictChangeNational {
  if (
    !record(value) ||
    !exactKeys(value, [
      'meshCount',
      'population2020',
      'population2050',
      'classes',
      'halvedMeshCount',
      'halvedMeshShare',
      'halvedPopulationShare2020',
      'populationBands',
      'sensitivity',
      'sensitivityByArea',
      'rankCorrelationWithPopulationChange',
      'rankCorrelationMeshVsPopulationShare',
    ]) ||
    value.meshCount !== meshes ||
    districtChangeScaled(value.population2020) === null ||
    districtChangeScaled(value.population2050) === null ||
    !count(value.halvedMeshCount) ||
    !percentOrNull(value.halvedMeshShare) ||
    !percentOrNull(value.halvedPopulationShare2020) ||
    typeof value.rankCorrelationWithPopulationChange !== 'number' ||
    Math.abs(value.rankCorrelationWithPopulationChange) > 1 ||
    typeof value.rankCorrelationMeshVsPopulationShare !== 'number' ||
    Math.abs(value.rankCorrelationMeshVsPopulationShare) > 1 ||
    !Array.isArray(value.classes) ||
    value.classes.length !== CLASS_COUNT ||
    !Array.isArray(value.populationBands) ||
    value.populationBands.length !== DISTRICT_CHANGE_POPULATION_BANDS.length ||
    !Array.isArray(value.sensitivity) ||
    value.sensitivity.length !== DISTRICT_CHANGE_SENSITIVITY_TENTHS.length ||
    !Array.isArray(value.sensitivityByArea)
  )
    return false;
  const classMeshes = value.classes.reduce(
    (sum: number, row, index) =>
      record(row) && row.label === DISTRICT_CHANGE_CLASS_LABELS[index] && count(row.meshCount)
        ? sum + row.meshCount
        : Number.NaN,
    0
  );
  const bandMeshes = value.populationBands.reduce(
    (sum: number, row, index) =>
      record(row) &&
      row.label === DISTRICT_CHANGE_POPULATION_BANDS[index]!.label &&
      count(row.meshCount) &&
      count(row.halvedMeshCount) &&
      row.halvedMeshCount <= row.meshCount
        ? sum + row.meshCount
        : Number.NaN,
    0
  );
  const sensitivityValid = value.sensitivity.every(
    (row, index) =>
      record(row) &&
      row.ratio === DISTRICT_CHANGE_SENSITIVITY_TENTHS[index]! / 10 &&
      count(row.meshCount) &&
      row.meshCount <= meshes &&
      percentOrNull(row.meshShare) &&
      typeof row.population2020 === 'number' &&
      percentOrNull(row.populationShare) &&
      Array.isArray(row.topAreaCodes) &&
      row.topAreaCodes.length === 3 &&
      new Set(row.topAreaCodes).size === 3 &&
      row.topAreaCodes.every((code) => PREFECTURE_AREA_CODES.includes(String(code)))
  );
  const main = value.sensitivity[DISTRICT_CHANGE_SENSITIVITY_TENTHS.indexOf(5)];
  return (
    classMeshes === meshes &&
    bandMeshes === meshes &&
    sensitivityValid &&
    record(main) &&
    main.meshCount === value.halvedMeshCount &&
    main.populationShare === value.halvedPopulationShare2020 &&
    value.sensitivityByArea.length === PREFECTURE_COUNT &&
    value.sensitivityByArea.every(
      (row, index) =>
        record(row) &&
        exactKeys(row, ['areaCode', 'meshShares', 'populationShares']) &&
        row.areaCode === PREFECTURE_AREA_CODES[index] &&
        Array.isArray(row.meshShares) &&
        row.meshShares.length === DISTRICT_CHANGE_SENSITIVITY_TENTHS.length &&
        row.meshShares.every(percentOrNull) &&
        Array.isArray(row.populationShares) &&
        row.populationShares.length === DISTRICT_CHANGE_SENSITIVITY_TENTHS.length &&
        row.populationShares.every(percentOrNull)
    )
  );
}

/**
 * manifestを検証する。入力は承認済み集合 (district-change-inputs.ts) と順序まで完全一致、
 * 段階は 500m人口 + 1km人口 → 区分 → 集計、県別artifactは3段階で同じ SHA・bytes。
 */
export function parseGeoDistrictChangeManifest(
  value: unknown
): GeoAnalysisEvidenceManifest | null {
  if (
    !record(value) ||
    !exactKeys(value, [
      'schemaVersion',
      'slug',
      'generatedAt',
      'builder',
      'definitionSha256',
      'inputs',
      'stages',
      'aggregate',
      'quality',
      'national',
      'attribution',
    ]) ||
    value.schemaVersion !== 1 ||
    value.slug !== DISTRICT_CHANGE_SLUG ||
    !timestamp(value.generatedAt) ||
    typeof value.builder !== 'string' ||
    !sha(value.definitionSha256) ||
    !same(value.attribution, DISTRICT_CHANGE_ATTRIBUTION) ||
    !Array.isArray(value.inputs) ||
    !Array.isArray(value.stages) ||
    !record(value.quality)
  )
    return null;
  const expectedInputs = [
    ...DISTRICT_CHANGE_M500_FILES.map(
      (file) => ['ksj-population-mesh-500m', 'm500r6', file] as const
    ),
    ...DISTRICT_CHANGE_M1000_FILES.map(
      (file) => ['ipss-population-mesh-1km', 'mesh1000r6', file] as const
    ),
  ];
  if (value.inputs.length !== expectedInputs.length) return null;
  for (let i = 0; i < expectedInputs.length; i++) {
    const [layerId, datasetId, [key, bytes, hash, records]] = expectedInputs[i]!;
    const input = value.inputs[i];
    if (
      !record(input) ||
      !exactKeys(input, [
        'layerId',
        'datasetId',
        'version',
        'key',
        'sha256',
        'bytes',
        'records',
        'geometry',
        'role',
        'usedInCalculation',
        'retrievedAt',
      ]) ||
      input.layerId !== layerId ||
      input.datasetId !== datasetId ||
      input.version !== '24' ||
      input.key !== key ||
      input.sha256 !== hash ||
      input.bytes !== bytes ||
      input.records !== records ||
      input.geometry !== 'mesh' ||
      input.role !== 'calculation-input' ||
      input.usedInCalculation !== true ||
      !timestamp(input.retrievedAt)
    )
      return null;
  }
  const aggregate = value.aggregate;
  const root = `app/geo/${DISTRICT_CHANGE_SLUG}`;
  if (
    !artifact(aggregate) ||
    !exactKeys(aggregate, ['key', 'sha256', 'bytes', 'recordCount']) ||
    aggregate.key !== `${root}/item.json` ||
    aggregate.recordCount !== PREFECTURE_COUNT ||
    value.stages.length !== STAGE_GRAPH.length
  )
    return null;
  const perArea = new Map<string, Record<string, unknown>>();
  const recordCounts: number[] = [];
  for (let i = 0; i < STAGE_GRAPH.length; i++) {
    const stage = value.stages[i];
    const [id, kind, role, ...refs] = STAGE_GRAPH[i]!;
    if (
      !record(stage) ||
      !exactKeys(stage, [
        'id',
        'label',
        'kind',
        'role',
        'inputIds',
        'operation',
        'outputKeyPattern',
        'outputs',
      ]) ||
      stage.id !== id ||
      stage.kind !== kind ||
      stage.role !== role ||
      !same(stage.inputIds, refs) ||
      typeof stage.label !== 'string' ||
      !stage.label.trim() ||
      typeof stage.operation !== 'string' ||
      !stage.operation.trim() ||
      typeof stage.outputKeyPattern !== 'string' ||
      !Array.isArray(stage.outputs)
    )
      return null;
    if (kind === 'aggregate') {
      if (!same(stage.outputs, [aggregate])) return null;
      continue;
    }
    if (stage.outputs.length !== PREFECTURE_COUNT) return null;
    let records = 0;
    for (let n = 0; n < PREFECTURE_COUNT; n++) {
      const output = stage.outputs[n];
      const code = PREFECTURE_AREA_CODES[n]!;
      if (
        !artifact(output) ||
        !exactKeys(output, ['key', 'sha256', 'bytes', 'recordCount', 'areaCode']) ||
        output.areaCode !== code ||
        output.key !== `${root}/pref/${to2DigitPrefCode(code)}.json` ||
        Number(output.bytes) > DETAIL_MAX_BYTES ||
        Number(output.recordCount) <= 0
      )
        return null;
      // 同じ県のartifactは、どの段階でも同じ本文を指す (件数だけが段階の数え方で変わる)。
      const previous = perArea.get(code);
      if (previous && (previous.sha256 !== output.sha256 || previous.bytes !== output.bytes))
        return null;
      perArea.set(code, output);
      records += Number(output.recordCount);
    }
    recordCounts.push(records);
  }
  const q = value.quality;
  const meshes = sumRecords(DISTRICT_CHANGE_M500_FILES);
  const parents = sumRecords(DISTRICT_CHANGE_M1000_FILES);
  const maxBytes = Math.max(...[...perArea.values()].map((o) => Number(o.bytes)));
  if (
    !exactKeys(q, [
      'expectedAreas',
      'detailAreas',
      'conservationChecks',
      'sourceRecords',
      'derivedRecords',
      'populatedMeshes',
      'parentMeshes',
      'halvedMeshes',
      'maxDetailBytes',
    ]) ||
    !Object.values(q).every(count) ||
    q.expectedAreas !== PREFECTURE_COUNT ||
    q.detailAreas !== PREFECTURE_COUNT ||
    q.conservationChecks !== PREFECTURE_COUNT ||
    q.populatedMeshes !== meshes ||
    q.parentMeshes !== parents ||
    q.sourceRecords !== meshes + parents ||
    q.derivedRecords !== meshes ||
    !same(recordCounts, [meshes, parents, meshes]) ||
    Number(q.halvedMeshes) > meshes ||
    q.maxDetailBytes !== maxBytes ||
    !isNational(value.national, meshes) ||
    value.national.halvedMeshCount !== q.halvedMeshes
  )
    return null;
  return value as unknown as GeoAnalysisEvidenceManifest;
}
