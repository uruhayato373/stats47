/**
 * 市区町村ページの「どことの行き来が多いか」 (`app/city-flow/<市区町村>.json`)。
 * 通勤は国勢調査、引っ越しは住民基本台帳人口移動報告。生成は `ingest-city-flows.ts` (commute-flow-ingest.yml)。
 */
export interface CityFlowPartner {
  /** 市区町村コード。東京 23 区以外から見た 23 区は、まとめた `13100` */
  areaCode: string;
  areaName: string;
  prefectureCode: string;
  value: number;
}

export interface CityFlowDirection {
  /** ほかの市区町村との間の総数 (相手が分かるもの以外も含む) */
  total: number;
  /** 人数の多い順。上位だけ */
  partners: CityFlowPartner[];
}

export interface CityFlowSection {
  yearCode: string;
  inflow: CityFlowDirection;
  outflow: CityFlowDirection;
}

export interface CityFlowSnapshot {
  schemaVersion: 1;
  areaCode: string;
  commute: CityFlowSection | null;
  migration: CityFlowSection | null;
}

/** 東京都特別区部 (23 区の集約) */
export const TOKYO_WARDS_AGGREGATE_CODE = '13100';

export function cityFlowKeyPath(cityCode: string): string {
  return `app/city-flow/${cityCode}.json`;
}
