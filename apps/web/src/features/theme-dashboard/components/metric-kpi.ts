import {
  formatChartValue,
  formatUnitForDisplay,
  type AuthoredDisplay,
  type MetricDisplayScale,
  resolveMetricDisplayScale,
} from "@stats47/data-configs/unit";
import { formatValueWithPrecision, resolveValuePrecision } from "@stats47/utils";

import type {NumericDomainPolicy} from "@stats47/types";
/**
 * テーマページの KPI 1 件。
 *
 * `ThemeMetricsDashboard` が indicatorDataMap から導出し、旧カードグリッドと
 * `MetricSwitcherPanel` の両方が同じ形を受け取る (導出を二重実装しない)。
 *
 * ★GEO-SCOPE-SEPARATION-01 WP2: Theme Dashboard は 47都道府県比較面であり、既定 (未選択) は
 * 「日本」を表さない。`value`/`rank` は**都道府県選択時にだけ**その県の実値・順位を持つ。
 * 未選択時は `value`/`rank` を null にし、代わりに `topRanked` (実在する1位県の事実) を持つ。
 * 「47県平均」や「全国」を value に紛れ込ませる経路はこの型を経由できない
 * (`docs/02_実装計画/43_地理スコープ分離・日本統計基盤実装仕様.md`)。
 */
export type RankOrder = '大きい順' | '小さい順';

/** 1 位と最下位の県の値を比べて、順位の並べ方を返す (県の解説の rankOrder と同じ規則)。決められなければ null */
export function resolveRankOrder(rows: readonly { rank?: number | null; value?: number | null }[]): RankOrder | null {
  let first: number | undefined;
  let last: { rank: number; value: number } | undefined;
  for (const row of rows) {
    if (typeof row.rank !== 'number' || typeof row.value !== 'number') continue;
    if (row.rank === 1) first = row.value;
    if (!last || row.rank > last.rank) last = { rank: row.rank, value: row.value };
  }
  if (first === undefined || !last || first === last.value) return null;
  return first > last.value ? '大きい順' : '小さい順';
}

export interface MetricKpi {
  metricKey: string;
  trendDomain: NumericDomainPolicy;
  title: string;
  unit: string;
  /** 実際に表示する観測値の年次。 */
  yearName?: string;
  /**
   * ページの地域の値。県のページはその県の値、全国のページは全国の値 (e-Stat の全国行)。全国行の無い指標の全国のページは
   * null (47 県の平均や 1 位の県の値を代わりに出さない。2026-10-31)
   */
  value: number | null;
  /** 県のページだけ、その県の全国順位。全国のページは null。 */
  rank: number | null;
  /** 順位の並べ方 (1 位の県の値が最下位の県より大きいか)。読者が「47位」を高いのか低いのか読めるよう順位に添える */
  rankOrder?: RankOrder | null;
  total: number;
  /** 47 都道府県の値から決めた小数桁 (resolveValuePrecision)。値の表示をこの桁で揃える */
  precision?: number;
  /** ランキング snapshot の provenance。フッターの出典導線に使用する。 */
  sourceName?: string;
  sourceLink?: string;
  sourceLinks?: Array<{ label: string; url: string }>;
  /** 各年の 47 都道府県の平均 (全国の値ではない。県の系列が取れないときの代わりで「都道府県平均」と呼ぶ) */
  series: { year: number; value: number }[];
  /** 公式の全国の系列。全国のページの推移に使う。無い指標は undefined */
  officialNationalSeries?: { year: number; value: number }[];
  /** 選択中都道府県の値をまだ取得中 (都道府県選択時のみ意味を持つ) */
  isLoading: boolean;
  /** 全国の値 (公式の全国の系列の最新の値)。無い指標は undefined (47 県の平均を代わりに作らない) */
  nationalValue?: number;
  /**
   * 桁の多い値を読める単位に寄せる倍率と単位 (「113,039,852千円」→「1,130億円」)。寄せない指標は undefined。
   * 決め方はランキングと同じ入口 `resolveMetricDisplayScale` (指標の定義の表示単位、無ければ図の規則)。
   * value・nationalValue・series は元の単位のまま持ち、表示のときだけ `formatMetricValue` / `metricDisplayUnit` で寄せる
   */
  displayScale?: Pick<MetricDisplayScale, "unit" | "factor" | "decimals">;
}

/**
 * 指標グループの件数契約 (2026-09-17)。
 *
 * 選択 UI は「有効な選択肢が 2 件以上」のときだけ意味を持つ。1 件のグループに
 * チェックボックス・タブ・選択タイルを出すと、外せない checked 状態と見出しの重複だけが残る。
 * `MetricSwitcherPanel` は `MultiMetricGroup` しか受け取らず、1 件は `SingleMetricCard` が描く。
 * 判定は ThemeCatalog の定義件数ではなく、観測不足で落とした**後**の実件数で行う。
 * 正典: docs/01_技術設計/04_デザインシステム.md「選択 UI と集合レイアウトの件数規則」
 */
/**
 * 指標の値の表示 (小数 2 桁まで)。数値タイルと県のページの説明文で同じ書き方にする (2026-10-30。
 * 旧: 説明文だけ丸めず「30.124%」、タイルは「30.12%」だった)
 */
export function formatMetricValue(
  value: number,
  precision?: number,
  displayScale?: MetricKpi["displayScale"]
): string {
  // 表示単位に寄せる指標は、寄せた桁で書く (丸めると 0 になる値は「0.1未満」。県の値を 0 と区別する)
  if (displayScale) return formatChartValue(value, displayScale);
  // 47 県の値から決めた桁があればそれで揃える。無いと 33.0% が「33%」になり、隣の県の 33.6% と桁がずれる (2026-11-02)
  if (precision !== undefined) return formatValueWithPrecision(value, precision);
  return value.toLocaleString('ja-JP', { maximumFractionDigits: 2 });
}

/** 値の書き方 (表示単位・倍率・小数桁)。MetricKpi と同じ項目で、文章 (県の説明文・Q&A) も同じ決め方で書く */
export type MetricValueDisplay = Pick<MetricKpi, "displayScale" | "precision">;

/**
 * 47 都道府県の値から、値の書き方を 1 回だけ決める (UNIT-NOTATION-FORMAT-01)。
 * 数値タイル・表・章の答え (MetricKpi 経由) と、県のページの説明文・Q&A が同じ単位・倍率・小数桁で書く
 * (旧: 文章だけ元の単位のまま「113,685,917百万円」)。決め方はランキングと同じ `resolveMetricDisplayScale`
 * (指標の定義の表示単位、無ければ図の規則) で、寄せない指標は displayScale を持たない。
 */
export function resolveMetricValueDisplay(
  metric: { unit: string | null | undefined; valueDisplay?: AuthoredDisplay | null },
  values: readonly number[],
): MetricValueDisplay {
  const scale = resolveMetricDisplayScale({ unit: metric.unit, display: metric.valueDisplay }, values);
  return {
    displayScale: scale.factor !== 1 ? { unit: scale.unit, factor: scale.factor, decimals: scale.decimals } : undefined,
    precision: resolveValuePrecision(values),
  };
}

/** 推移の点を表示単位へ寄せる (図のツールチップを数値タイルと同じ単位で書く)。寄せない指標はそのまま */
export function scaleMetricPoints<P extends { value: number }>(
  points: readonly P[],
  displayScale?: MetricKpi["displayScale"],
): P[] {
  if (!displayScale) return [...points];
  return points.map((point) => ({ ...point, value: point.value * displayScale.factor }));
}

/** 値の横に書く単位。表示単位に寄せる指標はその単位 */
export function metricDisplayUnit(metric: Pick<MetricKpi, "unit" | "displayScale">): string {
  if (metric.displayScale) return metric.displayScale.unit;
  return metric.unit ? formatUnitForDisplay(metric.unit) : "";
}

export type SingleMetricGroup = [MetricKpi];
export type MultiMetricGroup = [MetricKpi, MetricKpi, ...MetricKpi[]];

export function isSingleMetricGroup(
  metrics: MetricKpi[]
): metrics is SingleMetricGroup {
  return metrics.length === 1;
}

export function isMultiMetricGroup(
  metrics: MetricKpi[]
): metrics is MultiMetricGroup {
  return metrics.length >= 2;
}
