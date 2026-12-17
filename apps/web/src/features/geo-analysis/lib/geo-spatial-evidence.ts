import { fetchPrefectures } from '@stats47/area';
import {
  DISTRICT_CHANGE_CLASS_LABELS,
  DISTRICT_CHANGE_MAX_STRADDLING_SHARE,
  DISTRICT_CHANGE_MIN_COMPARABLE_MESHES,
  districtChangeMeshBounds,
  type GeoAnalysisPrefDetail,
  type GeoDistrictChangeNational,
  type GeoDistrictChangePrefDetail,
} from '@stats47/gis';

import { GEO_MAP_COLORS } from './geo-map.palette';
import { publicFacilityAuditRows } from './geo-public-facility-evidence';


import type { FeatureCollection, Polygon } from 'geojson';


export type SpatialView = 'population' | 'facilities' | 'overlap' | 'audit';
export function isGeoSpatialView(
  value: string | undefined,
  slug: string
): value is SpatialView {
  return (
    value === 'population' ||
    value === 'overlap' ||
    value === 'audit' ||
    ((slug === 'population-public-facility-access' || slug === 'population-landslide-exposure') && value === 'facilities')
  );
}

export const LOW_ELEVATION_POPULATION_LEGEND =
  '2020年人口：灰＝0人、薄青＝100人未満、青＝1,000人未満、濃青＝5,000人未満、最濃＝5,000人以上（1kmメッシュあたり）。';

export const POPULATION_LEGEND =
  '人口変化：青緑＝維持・増加、青＝15%未満減少、橙＝15〜30%減少、赤＝30%以上減少、灰＝基準人口0。';

export function landPointCategory(
  detail: Extract<GeoAnalysisPrefDetail, { slug: 'population-land-price' }>,
  index: number,
  meshes: ReadonlyMap<
    string,
    Exclude<GeoAnalysisPrefDetail, { slug: 'population-snow-designation' | 'population-landslide-exposure' | 'population-low-elevation' | 'population-district-change' }>['meshes'][number]
  > = new Map(detail.meshes.map((mesh) => [mesh[0], mesh]))
) {
  const point = detail.landPricePoints[index];
  const id = detail.pointMeshIds[index];
  const mesh = id ? meshes.get(id) : undefined;
  if (!point || !mesh) return { label: '人口メッシュ未接続', color: GEO_MAP_COLORS.landPriceCategory.unlinked };
  if (point[4] === null || mesh[5] <= 0)
    return { label: '比較対象外', color: GEO_MAP_COLORS.landPriceCategory.unlinked };
  const rising = point[4] > 0;
  const declining = mesh[6] < mesh[5];
  if (rising && declining)
    return { label: '地価上昇 × 人口減少', color: GEO_MAP_COLORS.landPriceCategory.risingDecline };
  if (rising) return { label: '地価上昇 × 人口維持・増加', color: GEO_MAP_COLORS.landPriceCategory.risingGrowth };
  if (declining)
    return { label: '地価横ばい・下落 × 人口減少', color: GEO_MAP_COLORS.landPriceCategory.flatDecline };
  return { label: '地価横ばい・下落 × 人口維持・増加', color: GEO_MAP_COLORS.landPriceCategory.flatGrowth };
}

/** 汎用のメッシュ地図が描く1区画。[id, 西E6, 南E6, 東E6, 北E6, 2020年人口, 2050年人口, 判定の段階(0=対象外)] */
export type SpatialMeshTuple = readonly [
  id: string,
  westE6: number,
  southE6: number,
  eastE6: number,
  northE6: number,
  population2020: number,
  population2050: number,
  level?: number,
];

/**
 * 市区町村の中の人口の残り方 (500mメッシュ) を、汎用のメッシュ地図が描ける形にする。
 * 境界はメッシュコードから復元し、判定の段階は 0=半分より多く残る / 1=半減（1人以上が残る） / 2=1人未満 (原典の0人を含む)。
 */
export function districtChangeSpatialMeshes(
  detail: Pick<GeoDistrictChangePrefDetail, 'meshes'>
): SpatialMeshTuple[] {
  return detail.meshes.map(([meshId, , population2020, population2050, changeClass]) => {
    const bounds = districtChangeMeshBounds(meshId);
    if (!bounds) throw new Error('Invalid half mesh');
    const [w, s, e, n] = bounds.map((value) => Math.round(value * 1e6)) as [number, number, number, number];
    return [meshId, w, s, e, n, population2020, population2050, changeClass >= 3 ? 2 : changeClass === 2 ? 1 : 0];
  });
}

export const DISTRICT_CHANGE_LEVEL_LABELS = [
  '半分より多く残る',
  '半分以下になる',
  '推計が1人未満になる',
] as const;

export function buildSpatialMeshMap(
  detail: { readonly meshes: readonly SpatialMeshTuple[] }
): FeatureCollection<Polygon> {
  return {
    type: 'FeatureCollection',
    features: detail.meshes.map((mesh) => {
      const [id, w, s, e, n, p2020, p2050] = mesh;
      return {
        type: 'Feature',
        id,
        properties: {
          id,
          p2020,
          p2050,
          change: p2020 > 0 ? ((p2050 - p2020) / p2020) * 100 : null,
          included: (mesh[7] ?? 0) > 0,
          level: mesh[7] ?? 0,
        },
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [w / 1e6, s / 1e6],
              [e / 1e6, s / 1e6],
              [e / 1e6, n / 1e6],
              [w / 1e6, n / 1e6],
              [w / 1e6, s / 1e6],
            ],
          ],
        },
      };
    }),
  };
}

/**
 * 検算の 1 行。数値タイル (値 24px) に出すので、`value` には式の結果 (合計・比率・一致の判定) だけを入れ、
 * 内訳の式 (「A + B + C」「分子 / 分母」) は `meta` (値の下の補足・12px) に分ける。
 * 式を丸ごと値に入れると、4 列のマスで 1 枚が 5〜7 行になる (UI-FOLLOWUP-01)。
 */
export interface SpatialAuditRow {
  /** 何の検算か。式の行は「内訳 = 結果」の名前を書く */
  label: string;
  /** 式の結果 */
  value: string;
  /** 内訳の式。結果が 1 つだけの行は持たない */
  meta?: string;
}

function lowElevationAuditRows(
  detail: Extract<GeoAnalysisPrefDetail, { slug: 'population-low-elevation' }>
): SpatialAuditRow[] {
  const s = detail.summary;
  const people = (v: number) => `${Math.round(v).toLocaleString('ja-JP')}人`;
  const percent = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)}%`);
  const [five] = s.thresholds.filter((row) => row.thresholdM === 5);
  return [
    {
      label: '標高不明 + 0m以下 + 0m超5m以下 + 5m超10m以下 + 10m超 = 県の1kmメッシュ人口',
      value: people(s.population2020),
      meta: s.bands.map((band) => people(band.population)).join(' + '),
    },
    {
      label: '1kmメッシュ人口の合計 / 国勢調査2020の都道府県人口',
      value: s.conservation.matchesCensus ? '一致' : '不一致',
      meta: `${people(s.conservation.meshPopulation)} / ${people(s.conservation.censusPopulation2020)}`,
    },
    {
      label: '平均標高5m以下の人口 / 県の人口',
      value: five ? percent(five.meanBased.sharePercent) : '—',
      meta: five ? `${people(five.meanBased.population)} / ${people(s.population2020)}` : undefined,
    },
    // 基準高ごとに 1 行。3 つの基準高を 1 枚に並べると値が 3 行になる
    ...s.thresholds.map((row) => ({
      label: `${row.thresholdM}m以下の人口割合（平均標高基準 / 最低標高基準）`,
      value: `${percent(row.meanBased.sharePercent)} / ${percent(row.minBased.sharePercent)}`,
    })),
  ];
}

/**
 * 1 万倍で持つ按分人口 (豪雪・土砂災害) を、数値タイルの値として人の単位に丸めて書く。
 * 小数 4 桁のまま値に入れると「2,201,271.9866人」が幅 1280px の 4 列のマスに収まらず、末尾の「人」だけが
 * 2 行目に折り返す (UI-FOLLOWUP-02)。丸め前の値は補足の内訳に残し、検算は丸め前の値で行う。
 */
function scaledPeopleValue(scaled: number): string {
  return `${Math.round(scaled / 10000).toLocaleString('ja-JP')}人`;
}

const sharePercent = (v: number | null) => (v === null ? '—' : `${v.toFixed(1)}%`);

/**
 * 選択した県の市区町村別の集計を、共通の表 (ValueTable) の列と行にする。
 * 行は原典の市町村コード順、続いて「またがる区画」、最後に県合計。合計の行は上の行の足し算と一致する。
 * 順位は付けない。区画が少ない市区町村の割合は参考値と書き、合算・旧区コードは「※」と表の下の注で示す。
 */
export function districtChangeMunicipalityTable(detail: GeoDistrictChangePrefDetail) {
  const people = (v: number) => Math.round(v).toLocaleString('ja-JP');
  const rate = (v: number | null) => (v === null ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`);
  const cells = (
    label: string,
    group: GeoDistrictChangePrefDetail['straddling'],
    municipality?: GeoDistrictChangePrefDetail['municipalities'][number]
  ): string[] => [
    label,
    people(group.population2020),
    people(group.population2050),
    rate(group.populationChangeRate),
    group.meshCount.toLocaleString('ja-JP'),
    ...group.classMeshCounts.map((count) => count.toLocaleString('ja-JP')),
    municipality && !municipality.comparable
      ? `${sharePercent(group.halvedPopulationShare2020)}（参考値）`
      : sharePercent(group.halvedPopulationShare2020),
    municipality && !municipality.comparable
      ? `${sharePercent(group.halvedMeshShare)}（参考値）`
      : sharePercent(group.halvedMeshShare),
    municipality ? municipality.straddlingMeshCount.toLocaleString('ja-JP') : '—',
    municipality ? sharePercent(municipality.straddlingPopulationShare2020) : '—',
  ];
  const s = detail.summary;
  const rows: { key: string; cells: string[]; total?: boolean }[] = [
    ...detail.municipalities.map((row) => ({
      key: row.code,
      cells: cells(
        row.name === null
          ? `コード${row.code}（名称の対応なし）`
          : `${row.name}${row.note === null ? '' : '※'}`,
        row,
        row
      ),
    })),
    ...(detail.straddling.meshCount > 0
      ? [{ key: 'straddling', cells: cells('複数の市区町村にまたがる区画', detail.straddling) }]
      : []),
    {
      key: 'total',
      total: true,
      cells: cells(`${detail.areaName}の合計`, {
        meshCount: s.meshCount,
        population2020: s.population2020,
        population2050: s.population2050,
        populationChangeRate: s.populationChangeRate,
        classMeshCounts: [
          s.classes[0]!.meshCount,
          s.classes[1]!.meshCount,
          s.classes[2]!.meshCount,
          s.classes[3]!.meshCount,
          s.classes[4]!.meshCount,
        ],
        halvedMeshShare: s.halvedMeshShare,
        halvedPopulationShare2020: s.halvedPopulationShare2020,
      }),
    },
  ];
  return {
    columns: [
      { key: 'name', header: '市区町村', rowHeader: true, align: 'left' as const },
      { key: 'population2020', header: '2020年人口' },
      { key: 'population2050', header: '2050年人口（推計）' },
      { key: 'changeRate', header: '増減率' },
      { key: 'meshCount', header: '500m区画' },
      ...DISTRICT_CHANGE_CLASS_LABELS.map((label, index) => ({ key: `class${index}`, header: label })),
      { key: 'halvedPopulationShare2020', header: '半分以下の区画に住む人口の割合（2020年・主指標）' },
      { key: 'halvedMeshShare', header: '半分以下の区画の割合' },
      { key: 'straddlingMeshCount', header: 'またがる区画（この表の行の外）' },
      { key: 'straddlingPopulationShare2020', header: 'またがる区画の人口割合（2020年）' },
    ],
    rows,
  };
}

/** 市区町村の表の下に置く注。参考値の基準と、「※」を付けた原典コードの中身。 */
export function districtChangeMunicipalityNotes(detail: GeoDistrictChangePrefDetail): string[] {
  return [
    `次の市区町村の割合は参考値で、順位や比較の対象にしません。500m区画が${DISTRICT_CHANGE_MIN_COMPARABLE_MESHES}未満の行、またがる区画の人口割合が${DISTRICT_CHANGE_MAX_STRADDLING_SHARE}%以上の行、複数の市町村をまとめた原典コードの行です。この表は市区町村の総人口の順位には使えません。`,
    ...detail.municipalities
      .filter((row) => row.note !== null)
      .map((row) => `※${row.name}：${row.note}`),
  ];
}

/** 2020年の区画人口の規模ごとに、半分以下になる区画の割合を並べる。 */
export function districtChangeBandTable(detail: GeoDistrictChangePrefDetail) {
  return {
    columns: [
      { key: 'band', header: '2020年の区画人口', rowHeader: true, align: 'left' as const },
      { key: 'meshCount', header: '500m区画' },
      { key: 'halvedMeshCount', header: '半分以下になる区画' },
      { key: 'halvedMeshShare', header: '半分以下の区画の割合' },
      { key: 'population2020', header: '2020年人口' },
    ],
    rows: detail.summary.populationBands.map((band) => ({
      key: band.label,
      cells: [
        band.label,
        band.meshCount.toLocaleString('ja-JP'),
        band.halvedMeshCount.toLocaleString('ja-JP'),
        sharePercent(band.halvedMeshShare),
        Math.round(band.population2020).toLocaleString('ja-JP'),
      ],
    })),
  };
}

/** 「半分以下」の線を動かしたときの割合。選んだ県と全国、全国で人口の割合が最も高い県を並べる。1人未満の区画は線に関係なく含む。 */
export function districtChangeSensitivityTable(
  detail: GeoDistrictChangePrefDetail,
  national: GeoDistrictChangeNational
) {
  const names = new Map(fetchPrefectures().map((pref) => [pref.prefCode, pref.prefName]));
  return {
    columns: [
      { key: 'ratio', header: '線（2020年人口の倍率。1人未満の区画は常に含む）', rowHeader: true, align: 'left' as const },
      { key: 'areaPopulation', header: `${detail.areaName}の、線の下の区画に住む人口の割合` },
      { key: 'nationalPopulation', header: '全国の、線の下の区画に住む人口の割合' },
      { key: 'area', header: `${detail.areaName}の区画の割合` },
      { key: 'national', header: '全国の区画の割合' },
      { key: 'leader', header: '人口の割合が最も高い県', align: 'left' as const },
    ],
    rows: detail.summary.sensitivity.map((row, index) => {
      const all = national.sensitivity[index]!;
      const leader = all.topAreaCodes[0]!;
      return {
        key: String(row.ratio),
        cells: [
          `${row.ratio}倍以下${row.ratio === 0.5 ? '（この分析の線）' : ''}`,
          sharePercent(row.populationShare),
          sharePercent(all.populationShare),
          sharePercent(row.meshShare),
          sharePercent(all.meshShare),
          names.get(leader) ?? leader,
        ],
      };
    }),
  };
}

function districtChangeAuditRows(detail: GeoDistrictChangePrefDetail): SpatialAuditRow[] {
  const s = detail.summary;
  const people = (v: number) => `${Math.round(v).toLocaleString('ja-JP')}人`;
  const cells = (v: number) => `${v.toLocaleString('ja-JP')}区画`;
  const municipalityCells = detail.municipalities.reduce((sum, row) => sum + row.meshCount, 0);
  const halvedPopulation = s.classes.slice(2).reduce((sum, row) => sum + row.population2020, 0);
  const c = s.conservation;
  return [
    {
      label: `${DISTRICT_CHANGE_CLASS_LABELS.join(' + ')} = 2020年に人口がある500m区画`,
      value: cells(s.meshCount),
      meta: s.classes.map((row) => row.meshCount.toLocaleString('ja-JP')).join(' + '),
    },
    {
      label: '半分以下になる区画（半減（1人以上が残る） + 1人未満 + 0人） / 2020年に人口がある区画',
      value: sharePercent(s.halvedMeshShare),
      meta: `${cells(s.halvedMeshCount)} / ${cells(s.meshCount)}`,
    },
    {
      label: '半分以下になる区画に住む人口 / 2020年の人口',
      value: sharePercent(s.halvedPopulationShare2020),
      meta: `${people(halvedPopulation)} / ${people(s.population2020)}`,
    },
    {
      label: '市区町村の区画 + 複数の市区町村にまたがる区画 = 県の区画',
      value: cells(s.meshCount),
      meta: `${municipalityCells.toLocaleString('ja-JP')} + ${detail.straddling.meshCount.toLocaleString('ja-JP')}`,
    },
    {
      label: '2020年：500mメッシュの合計 / 1kmメッシュの合計',
      value: c.parentMatches ? '一致' : '不一致',
      meta: `${people(s.population2020)} / ${people(c.parentPopulation2020)}`,
    },
    {
      label: '2050年：500mメッシュの合計 / 1kmメッシュの合計',
      value: c.parentMatches ? '一致' : '不一致',
      meta: `${people(s.population2050)} / ${people(c.parentPopulation2050)}`,
    },
    {
      label: '2050年の原典値が0人の区画 / 秘匿記号が付く区画',
      value: `${s.classes[4]!.meshCount.toLocaleString('ja-JP')} / ${cells(s.secrecyMeshCount2050)}`,
      meta: '秘匿は年齢階級別の人口だけに掛かり、判定に使う総数には掛かりません',
    },
  ];
}

export function spatialAuditRows(
  detail: GeoAnalysisPrefDetail
): SpatialAuditRow[] {
  if (detail.slug === 'population-district-change') return districtChangeAuditRows(detail);
  if (detail.slug === 'population-landslide-exposure') {
    // 理由の文章は値 (24px) に入れず補足 (12px) に置く。値に入れると 1 枚が 5 行になる (UI-FOLLOWUP-02)
    if (detail.status !== 'available') return [{ label: '土砂災害警戒区域の人口と施設', value: '対象外', meta: detail.reason }];
    const s=detail.summary, people=(v:number)=>(v/10000).toLocaleString('ja-JP',{maximumFractionDigits:4});
    return [
      { label: '入力面外 + 警戒のみ + 特別 = 基準人口', value: scaledPeopleValue(s.totalScaled), meta: s.exclusiveScaled.map(people).join(' + ') },
      { label: '市町村役場等：入力面外 + 警戒のみ + 特別 = 全施設', value: `${s.facilities.administrative.totalScaled}施設`, meta: s.facilities.administrative.exclusiveScaled.join(' + ') },
      { label: '公的集会施設：入力面外 + 警戒のみ + 特別 = 全施設', value: `${s.facilities.meeting.totalScaled}施設`, meta: s.facilities.meeting.exclusiveScaled.join(' + ') },
    ];
  }
  if (detail.slug === 'population-public-facility-access')
    return publicFacilityAuditRows(detail);
  if (detail.slug === 'population-low-elevation') return lowElevationAuditRows(detail);
  if (detail.slug === 'population-snow-designation') {
    const s=detail.summary, people=(v:number)=>`${(v/10000).toLocaleString('ja-JP',{maximumFractionDigits:4})}人`;
    return [
      {label:'区域外 + 通常豪雪 + 特別豪雪 = 基準人口',value:scaledPeopleValue(s.populationTotalScaled),meta:s.populationScaled.map(people).join(' + ')},
      // 採る値は中心包含。格子全体が区域に入る人口 (全格子包含) と、区域に少しでも掛かる格子の人口 (一部交差) が下限と上限
      {label:'指定区域の人口：中心包含（全格子包含 〜 一部交差）',value:scaledPeopleValue(s.populationScaled[1]+s.populationScaled[2]),meta:`全格子包含 ${people(s.lowerScaled[0])} 〜 一部交差 ${people(s.upperScaled[0])}`},
      {label:'境界を横切る格子人口',value:scaledPeopleValue(s.boundaryScaled[0])},
      {label:'通常区域 + 特別区域 = 指定区域面積',value:`${s.designatedAreaKm2.toFixed(3)} km²`,meta:`${s.regularOnlyAreaKm2.toFixed(3)} + ${s.specialAreaKm2.toFixed(3)}`},
    ];
  }
  const people = (v: number) => `${Math.round(v).toLocaleString('ja-JP')}人`;
  if (detail.slug === 'population-land-price') {
    const s = detail.summary;
    return [
      {
        label: '接続地点 + 未接続地点 = 全住宅地点',
        value: `${s.pointCount}地点`,
        meta: `${s.matchedPointCount} + ${s.unmatchedPointCount}`,
      },
      {
        label: '比較可能 / 接続したが比較不能',
        value: `${s.comparablePointCount} / ${s.matchedPointCount - s.comparablePointCount}地点`,
      },
      {
        label: '地価上昇 × 人口減少 / 比較可能地点',
        value: s.risingDecliningPointShare === null ? '算出不可' : `${s.risingDecliningPointShare}%`,
        meta: `${s.risingDecliningPointCount} / ${s.comparablePointCount}地点`,
      },
    ];
  }
  const s = detail.summary;
  const inside2020 =
    detail.slug === 'population-flood-risk'
      ? detail.summary.exposedPopulation2020
      : detail.summary.accessiblePopulation2020;
  const inside2050 =
    detail.slug === 'population-flood-risk'
      ? detail.summary.exposedPopulation2050
      : detail.summary.accessiblePopulation2050;
  return [
    {
      label: '2020年：判定内 + 判定外 = 全人口',
      value: people(s.population2020),
      meta: `${people(inside2020)} + ${people(s.population2020 - inside2020)}`,
    },
    {
      label: '2050年：判定内 + 判定外 = 全人口',
      value: people(s.population2050),
      meta: `${people(inside2050)} + ${people(s.population2050 - inside2050)}`,
    },
    {
      label: '同じ空間条件で比較した人口比率',
      value: `${s.population2020 > 0 ? ((inside2020 / s.population2020) * 100).toFixed(1) : '—'}% → ${s.population2050 > 0 ? ((inside2050 / s.population2050) * 100).toFixed(1) : '—'}%`,
    },
  ];
}
