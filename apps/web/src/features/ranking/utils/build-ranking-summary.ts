import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import {
  filterOutNationalArea,
  formatRankingValue,
  resolveRankingValueDisplay,
  tiedAreaNames,
  type RankingAreaScope,
  type RankingItem,
  type RankingValue,
} from "@stats47/ranking";


import { resolveRankingPrecision } from "./compute-ranking-header-stats";

/** 「上位3位」に並べる行の上限。同率で増えたときは書かない */
const MAX_TOP_NAMES = 4;

/** 倍率を書く下限の比 (題と説明文の buildRankingSeoText と同じ。これ未満は差だけを書く) */
const MIN_RATIO_TO_WRITE = 1.05;

/** 同じ順位に並ぶ地域と、その値 */
interface RankedGroup {
  /** 地域名。同率は「新潟県・福井県」 */
  names: string;
  /** 同じ順位の地域の数 */
  count: number;
  value: number;
  /** 表と同じ単位・桁で書いた値 */
  valueText: string;
}

export interface RankingSummary {
  top: RankedGroup;
  bottom: RankedGroup;
  /** 順位の付いた地域の数 */
  count: number;
  /** 3 位までの地域名。同率で多いときは null */
  topNames: string | null;
  /** 1 位と最下位の開き (「約1.6倍（差は27.76kg）」「9.48ポイント」)。全地域が同じ値なら null */
  gapText: string | null;
  /** 値を表と同じ単位・桁で書く */
  formatValue: (value: number) => string;
}

/**
 * 構造化データ (Dataset) と FAQ の文に使う要約。題・表と食い違わないよう、次をそろえる。
 * - 1 位と最下位は順位で決める (値の大小で決めると、少ないほど上位の指標で表と逆になる)
 * - 同率は並べて書く
 * - 単位と小数の桁は表と同じ `resolveRankingValueDisplay`
 * - 倍率は両方が正の値のときだけ書く (+1.35% と -8.13% を「約-0.2倍」と書いていた。2026-12-16)
 * 順位の付いた値が無ければ null。
 */
export function buildRankingSummary(
  item: Pick<RankingItem, "unit" | "valueDisplay">,
  rankingValues: readonly RankingValue[],
  scope: RankingAreaScope,
): RankingSummary | null {
  const ranked = filterOutNationalArea([...rankingValues])
    .filter((row): row is RankingValue & { value: number; rank: number } =>
      typeof row.value === "number" && Number.isFinite(row.value) && typeof row.rank === "number" && row.rank > 0)
    .sort((a, b) => a.rank - b.rank);
  if (ranked.length === 0) return null;

  const values = ranked.map((row) => row.value);
  const display = resolveRankingValueDisplay(item, values);
  const precision = display?.precision ?? resolveRankingPrecision(values);
  const unit = display?.unit ?? formatUnitForDisplay(item.unit ?? "");
  const number = (value: number) => formatRankingValue(value, precision, display?.factor);
  const formatValue = (value: number) => `${number(value)}${unit}`;

  const group = (rank: number): RankedGroup => {
    const rows = ranked.filter((row) => row.rank === rank);
    return {
      names: tiedAreaNames(rows.map((row) => row.areaName), scope.countNoun),
      count: rows.length,
      value: rows[0].value,
      valueText: formatValue(rows[0].value),
    };
  };
  const top = group(ranked[0].rank);
  const bottom = group(ranked[ranked.length - 1].rank);

  const high = Math.max(top.value, bottom.value);
  const low = Math.min(top.value, bottom.value);
  const difference = `${number(high - low)}${unit === "%" ? "ポイント" : unit}`;
  const ratio = low > 0 ? high / low : 0;
  const topRows = ranked.filter((row) => row.rank <= 3);

  return {
    top,
    bottom,
    count: ranked.length,
    topNames: topRows.length > 1 && topRows.length <= MAX_TOP_NAMES ? topRows.map((row) => row.areaName).join("、") : null,
    gapText: high === low ? null : ratio >= MIN_RATIO_TO_WRITE ? `約${ratio.toFixed(1)}倍（差は${difference}）` : difference,
    formatValue,
  };
}
