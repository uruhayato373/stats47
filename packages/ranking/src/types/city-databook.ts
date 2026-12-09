/**
 * 市区町村ページのデータブック (`app/areas/<県>/cities/<市区町村>/databook.json`)。
 *
 * 市区町村ランキングの配信値 (`app/municipalities/ranking/<key>/values.json`) を市区町村ごとに束ねたもの。
 * 値・全国順位はランキングページと同じものをそのまま写し、県内順位だけをここで数える。
 * 節は市区町村テーマ (`MUNICIPALITY_THEME_CATALOGS`)、並びと見出しは `CITY_DATABOOK_LAYOUT` が決める。
 * 生成は `generate-city-databooks.ts` (デプロイ時に市区町村ランキングの直後)。生成時刻は持たない
 * (中身が同じなら同じバイト列になり、変わった市区町村だけが反映される)。
 */

/** 指標の性質 (`@stats47/data-configs` の display-semantics と同じ語彙)。特徴の選定は率の指標だけを使う。 */
export type CityDatabookMetricBasis = 'rate' | 'total' | 'unknown';

export interface CityDatabookMetric {
  rankingKey: string;
  /** 市区町村ランキングページと同じ表示名 (同名の指標は限定子付き)。 */
  label: string;
  value: number;
  unit: string;
  yearCode: string;
  yearName: string;
  /** 全国の市区町村の中の順位と、比べた市区町村の数 (ランキングページと同じ)。 */
  nationalRank: number;
  nationalCount: number;
  /** 同じ都道府県の市区町村の中の順位と数。同じ値は同じ順位。 */
  prefectureRank: number;
  prefectureCount: number;
  /**
   * 同じ県内順位を分け合う市区町村の数 (自分を含む。2026-11-13)。東京 23 区の「可住地面積割合 100%」のように多くが同じ値で
   * 並ぶ指標を「特徴」や章の 1 文に選ばないために使う。この欄より前に作ったデータブックには無い
   */
  prefectureTies?: number;
  basis: CityDatabookMetricBasis;
}

export interface CityDatabookSection {
  /** 市区町村テーマの slug (`/municipalities/themes/<slug>`)。 */
  themeSlug: string;
  title: string;
  /** 先に出た節で載せた指標は重ねて載せない。 */
  metricKeys: string[];
}

export interface CityDatabookPopulationChange {
  value: number;
  yearCode: string;
  yearName: string;
}

/** 行政区の内訳の 1 指標 (政令指定都市のページだけ。MUNI-DESIGNATED-CITY-WARDS-01) */
export interface CityDatabookWardMetric {
  rankingKey: string;
  label: string;
  unit: string;
  /** 市全体の値と同じ年 */
  yearCode: string;
  yearName: string;
  /** 値のある行政区だけ。cityRank は市の中の順位 (値の大きい順・同じ値は同じ順位) */
  values: Array<{ areaCode: string; value: number; cityRank: number }>;
}

/**
 * 政令指定都市を行政区に分けた内訳 (WardMode `split`)。値は e-Stat の観測値 (`app/stats/<key>/cities.json`) の
 * 行政区の行をそのまま写す。行政区は市区町村ランキング (基礎自治体の単位) の順位に混ぜないので、全国順位は持たない。
 */
export interface CityDatabookWardBreakdown {
  /** 行政区 (コード順) */
  wards: Array<{ areaCode: string; areaName: string }>;
  /** 見出しの指標のうち、行政区に値があるもの */
  metrics: Record<string, CityDatabookWardMetric>;
}

/**
 * 同じ県で人口が近い市区町村 (MUNI-CITY-PAGE-SNIPPET-01 ③)。値は自分の見出しの指標 (headlineKeys) のうち
 * 相手に値のあるものだけ。年・単位は自分の metrics の同じ指標と同じ (同じ市区町村ランキングの配信値)。
 */
export interface CityDatabookNeighbor {
  areaCode: string;
  /** 「香川県 丸亀市」の形 (areaName と同じ)。 */
  areaName: string;
  values: Record<string, number>;
}

export interface CityDatabookSnapshot {
  schemaVersion: 1;
  areaCode: string;
  /** 「香川県 坂出市」の形 (市区町村マスタの名前)。 */
  areaName: string;
  prefectureCode: string;
  /** 見出しの KPI の指標キー (値の無い指標は除く)。 */
  headlineKeys: string[];
  /** 人口の前回の値 (人口の推移を title・説明文に書くため)。前回の値が無ければ null。 */
  previousPopulation: CityDatabookPopulationChange | null;
  sections: CityDatabookSection[];
  metrics: Record<string, CityDatabookMetric>;
  /** 政令指定都市だけが持つ行政区の内訳 */
  wardBreakdown?: CityDatabookWardBreakdown;
  /** 人口が近い県内の市区町村 (近い順・最大 5 件)。この欄より前に作ったデータブックには無い */
  neighbors?: CityDatabookNeighbor[];
}

export function cityDatabookKeyPath(prefectureCode: string, cityCode: string): string {
  return `app/areas/${prefectureCode}/cities/${cityCode}/databook.json`;
}
