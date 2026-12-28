/**
 * 市区町村ページの「施設までの距離と土地の条件」 (`app/city-access/<市区町村>.json`)。
 * 国土数値情報と国勢調査のメッシュ人口を重ねた集計。計算は packages/gis/src/geo-analysis/growth/、
 * 生成は `build-city-access.ts` (commute-flow-ingest.yml の target=city-access)。
 */
export const CITY_ACCESS_FACILITIES = ['station', 'highSchool', 'hospital', 'shinkansen', 'airport', 'capital'] as const;
export type CityAccessFacility = (typeof CITY_ACCESS_FACILITIES)[number];
export const CITY_ACCESS_ZONES = ['flood', 'embankment'] as const;
export type CityAccessZone = (typeof CITY_ACCESS_ZONES)[number];

export interface CityAccessDistance {
  facility: CityAccessFacility;
  /** 住民 1 人あたりの、いちばん近い施設までの直線距離の平均 (km) */
  meanKm: number;
  nationalMeanKm: number;
  /** その施設がいちばん近い人が最も多い施設の名前と、その割合 (%)。空港と新幹線の駅だけが持つ */
  nearest: { name: string; sharePct: number } | null;
}

export interface CityAccessZoneShare {
  zone: CityAccessZone;
  /** 区域の中に住む人口の割合 (%) */
  pct: number;
  nationalPct: number;
}

export interface CityAccessSnapshot {
  schemaVersion: 1;
  areaCode: string;
  distances: CityAccessDistance[];
  zones: CityAccessZoneShare[];
}

export function cityAccessKeyPath(cityCode: string): string {
  return `app/city-access/${cityCode}.json`;
}
