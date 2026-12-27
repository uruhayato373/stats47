/**
 * 空港の県別ページに出す「いちばん近い空港」を作る。
 *
 * 計算はしない。`geo-analysis/growth/distance-metrics.ts airport` が検算して残した evidence を読む。
 * 出力は `.local/r2/app/geo/history/airport/nearest.json`。R2 へは書かない。
 *
 *   node --import tsx packages/gis/src/infra-history/scripts/build-airport-nearest.ts
 */
import { buildAirportNearest } from "../airport-nearest";
import { infraHistoryKeys } from "../keys";

import { readVerifiedTables, writeLocalR2 } from "./growth-evidence";

async function main(): Promise<void> {
  const { checks, tables: [prefectures, nearest] } = await readVerifiedTables("geo-airport-distance-prefectures", ["prefectures.csv", "nearest.csv"]);
  const file = buildAirportNearest(prefectures, nearest);
  const bytes = writeLocalR2(infraHistoryKeys.nearest("airport"), file);
  const without = Object.values(file.prefectures).filter((pref) => pref.airports === 0).length;
  console.log(`[airport-nearest] 47 県 / 定期便のある空港が無い ${without} 府県 / ${(bytes / 1024).toFixed(0)} KB (検算 ${checks} 件)`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
