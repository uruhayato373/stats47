import type { ChartLegendItem } from '@stats47/components';

import { LANDSLIDE_CLASS_LABELS } from './build-geo-landslide-map-model';
import { LOW_ELEVATION_BAND_LABELS } from './build-geo-low-elevation-map-model';
import { populationLayerColor } from './geo-layer-data';
import { GEO_MAP_COLORS } from './geo-map.palette';
import {
  PUBLIC_FACILITY_BAND_COLORS,
  PUBLIC_FACILITY_BAND_LABELS,
} from './geo-public-facility-evidence';

import type { GeoCrossAnalysisSlug } from './geo-cross-analysis';

/** 地図の色見本。色は地図が塗る色 (geo-map.palette) をそのまま参照し、文章で色の名前を並べない。 */
export interface GeoMapLegend {
  /** 色見本の上に出す見出し */
  label: string;
  items: ChartLegendItem[];
}

const { populationChange, landPriceCategory, designationPopulation, designationClass, designationFacility } =
  GEO_MAP_COLORS;

/** 1kmメッシュの人口 (単体の人口の地図・標高 × 人口の人口の地図で共通) */
export const POPULATION_COUNT_LEGEND: GeoMapLegend = {
  label: '人口',
  items: [
    { value: 0, label: '0人' },
    { value: 1, label: '1〜99人' },
    { value: 100, label: '100〜999人' },
    { value: 1000, label: '1,000〜4,999人' },
    { value: 5000, label: '5,000人以上' },
  ].map(({ value, label }) => ({ key: String(value), label, color: populationLayerColor(value) })),
};

const POPULATION_CHANGE_LEGEND: GeoMapLegend = {
  label: '2020→2050年の人口変化',
  items: [
    { label: '維持・増加', color: populationChange.growing },
    { label: '15%以下の減少', color: populationChange.mildDecline },
    { label: '15%超〜30%以下の減少', color: populationChange.moderateDecline },
    { label: '30%超の減少', color: populationChange.severeDecline },
    { label: '2020年の人口が0人', color: populationChange.missing },
  ],
};

const DESIGNATION_POPULATION_LEGEND: GeoMapLegend = {
  label: '2020年基準人口',
  items: [
    { label: '100人未満', color: designationPopulation.low },
    { label: '100〜999人', color: designationPopulation.medium },
    { label: '1,000人以上', color: designationPopulation.high },
  ],
};

const OVERLAP_LEGENDS: Record<GeoCrossAnalysisSlug, GeoMapLegend[]> = {
  'population-land-price': [
    {
      label: '点の色（地価の前年比 × 2050年までの人口）',
      items: [
        { label: '地価上昇 × 人口減少', color: landPriceCategory.risingDecline },
        { label: '地価上昇 × 人口維持・増加', color: landPriceCategory.risingGrowth },
        { label: '地価横ばい・下落 × 人口減少', color: landPriceCategory.flatDecline },
        { label: '地価横ばい・下落 × 人口維持・増加', color: landPriceCategory.flatGrowth },
        { label: '人口メッシュに未接続・比較対象外', color: landPriceCategory.unlinked },
      ],
    },
    { ...POPULATION_CHANGE_LEGEND, label: '背景の薄い色（1kmメッシュの人口変化）' },
  ],
  'population-flood-risk': [
    {
      label: '浸水想定区域の判定',
      items: [
        { label: '中心点が浸水想定区域の中', color: GEO_MAP_COLORS.spatialInclusion.included },
        { label: '中心点が今回の区域データの外', color: GEO_MAP_COLORS.spatialInclusion.excluded },
      ],
    },
  ],
  'population-station-access': [
    {
      label: '駅800m圏',
      items: [
        { label: '中心点が駅から直線800m以内', color: GEO_MAP_COLORS.stationAccess.accessible },
        { label: '800m圏の外', color: GEO_MAP_COLORS.stationAccess.outside },
      ],
    },
  ],
  'population-public-facility-access': [
    {
      label: '距離帯',
      items: PUBLIC_FACILITY_BAND_LABELS.map((label, band) => ({
        label,
        color: PUBLIC_FACILITY_BAND_COLORS[band],
      })),
    },
  ],
  'population-landslide-exposure': [
    {
      label: '指定区域',
      items: [2, 1, 0].map((index) => ({
        label: LANDSLIDE_CLASS_LABELS[index],
        color: designationClass[index],
      })),
    },
  ],
  'population-snow-designation': [
    {
      label: '豪雪指定区域',
      items: [
        { label: '特別豪雪区域', color: designationClass[2] },
        { label: '通常の豪雪指定区域', color: designationClass[1] },
        { label: '中心が指定区域データの外', color: designationClass[0] },
      ],
    },
  ],
  'population-low-elevation': [
    {
      label: '平均標高',
      items: LOW_ELEVATION_BAND_LABELS.map((label, band) => ({
        label,
        color: GEO_MAP_COLORS.lowElevationBands[band],
      })),
    },
  ],
  'population-district-change': [
    {
      label: '2050年の推計人口の残り方',
      items: [
        { label: '1人未満になる（原典の0人を含む）', color: populationChange.severeDecline },
        { label: '半分以下になる', color: populationChange.moderateDecline },
        { label: '半分より多く残る', color: GEO_MAP_COLORS.spatialInclusion.excluded },
      ],
    },
  ],
};

/** 分析と表示の段階に対応する色見本 */
export function geoMapLegends(
  slug: GeoCrossAnalysisSlug,
  stage: 'population' | 'facilities' | 'overlap'
): GeoMapLegend[] {
  if (stage === 'overlap') return OVERLAP_LEGENDS[slug];
  if (stage === 'facilities')
    return slug === 'population-landslide-exposure'
      ? [
          {
            label: '施設の点',
            items: [
              { label: '指定区域の中の施設', color: designationFacility.inside },
              { label: '今回の区域データの外の施設', color: designationFacility.outside },
            ],
          },
          ...OVERLAP_LEGENDS[slug],
        ]
      : [];
  if (slug === 'population-low-elevation') return [POPULATION_COUNT_LEGEND];
  if (slug === 'population-landslide-exposure' || slug === 'population-snow-designation')
    return [DESIGNATION_POPULATION_LEGEND];
  return [POPULATION_CHANGE_LEGEND];
}
