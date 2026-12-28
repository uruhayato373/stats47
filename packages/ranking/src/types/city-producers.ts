/**
 * 市区町村ページの「農業と漁業の担い手」 (`app/city-producers/<市区町村>.json`)。
 * 農林業センサスと漁業センサスの経営体数。生成は `ingest-city-producers.ts` (commute-flow-ingest.yml)。
 */
export interface CityProducerRow {
  yearCode: string;
  /** 経営体の数 */
  total: number;
  /** そのうち個人 (世帯) の経営体 */
  individual: number;
  /** 県の計 (同じ表) */
  prefectureTotal: number;
  /** 県内で多い方から何番目か (1 つ以上ある市区町村の中) */
  prefectureRank: number;
  /** 1 つ以上ある市区町村の数 (県内) */
  prefectureCityCount: number;
}

export interface CityProducersSnapshot {
  schemaVersion: 1;
  areaCode: string;
  /** 経営体が無い市区町村は null */
  farming: CityProducerRow | null;
  /** 海面漁業の経営体が無い市区町村 (内陸など) は null */
  fishing: CityProducerRow | null;
}

export function cityProducersKeyPath(cityCode: string): string {
  return `app/city-producers/${cityCode}.json`;
}
