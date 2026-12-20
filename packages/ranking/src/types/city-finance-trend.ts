/**
 * 市区町村の財政のページの推移 (`app/areas/<県>/cities/local-finance-trend.json`)。
 *
 * 市区町村の財政 5 指標 (R2 の観測値 cities.json。総務省の市町村決算カードを照合して取り込んだ値) から、
 * 県ごとに 1 ファイルへ束ねた派生物。その町の値と、同じ類型・全国の中央値を、年を揃えた配列で持つ。
 * 配列は `years` と同じ並びで、その年に値が無ければ null。生成は `generate-city-finance-trend.ts`
 * (デプロイと sync-snapshots)。生成時刻は持たない (中身が同じなら同じバイト列になる)。
 *
 * 照合していない写し (`apps/web/public/finance-cards/cities`・`similar-averages.json`) の値は入れない。
 * 取り込むのは、同じ類型の団体を束ねるための類型の名前だけ (数値ではない)。
 */

/** 推移の年度。決算カードを照合して取り込んだ 2020〜2024 年度 (県の財政のページの推移と同じ範囲) */
export const CITY_FINANCE_TREND_YEARS = [2020, 2021, 2022, 2023, 2024] as const;

/** 推移を出す指標 (市区町村の財政の 5 指標)。順序は市区町村ランキングの並びと同じ */
export const CITY_FINANCE_TREND_METRIC_KEYS = [
  'fiscal-strength-index',
  'current-balance-ratio-city',
  'real-public-debt-service-ratio-city',
  'future-burden-ratio-city',
  'real-balance-ratio-city',
] as const;

export type CityFinanceTrendMetricKey = (typeof CITY_FINANCE_TREND_METRIC_KEYS)[number];

/** 年度ごとの値の並び (`years` と同じ順)。値の無い年度は null */
export type CityFinanceTrendSeries = Array<number | null>;

export interface CityFinanceTrendMetric {
  unit: string;
  /** 全国の団体の中央値 (その年に値のある団体だけで数える) */
  national: CityFinanceTrendSeries;
  /** この県の団体が属する類型ごとの、全国の同じ類型の団体の中央値 */
  types: Record<string, CityFinanceTrendSeries>;
}

export interface CityFinanceTrendCity {
  /** 市町村類型 (「Ⅱ－２」「中核市」など)。分からない団体は null */
  type: string | null;
  values: Partial<Record<CityFinanceTrendMetricKey, CityFinanceTrendSeries>>;
}

export interface CityFinanceTrendSnapshot {
  schemaVersion: 1;
  /** 5 桁の県コード (`01000`) */
  prefectureCode: string;
  years: number[];
  metrics: Partial<Record<CityFinanceTrendMetricKey, CityFinanceTrendMetric>>;
  /** 市区町村コード (5 桁) → 値 */
  cities: Record<string, CityFinanceTrendCity>;
}

export function cityFinanceTrendKeyPath(prefectureCode: string): string {
  return `app/areas/${prefectureCode}/cities/local-finance-trend.json`;
}
