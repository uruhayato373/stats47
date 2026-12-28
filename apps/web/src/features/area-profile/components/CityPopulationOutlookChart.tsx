"use client";

import { TrendChart, type ChartPoint } from "@/components/charts/TrendChart";

interface Props {
  points: ChartPoint[];
  /** 最後の国勢調査の年。これより後は推計なので破線にする */
  lastActualYear: number;
}

/** 国勢調査の人口と将来推計を 1 本の線で描く (サーバーのページから書式の関数を渡せないので、ここで決める)。 */
export function CityPopulationOutlookChart({ points, lastActualYear }: Props) {
  return <TrendChart points={points} label="人口" unit="人" projectedAfterYear={lastActualYear} formatValue={(value) => value.toLocaleString("ja-JP")} />;
}
