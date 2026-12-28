/**
 * 鉄道の県別ページに出す「駅の周りの人口は2050年にどうなるか」を作る。
 *
 * 計算はしない。`geo-analysis/growth/station-outlook.ts` が検算して残した evidence を読む。
 * 出力は `.local/r2/app/geo/history/railway/outlook.json`。R2 へは書かない。
 *
 *   node --import tsx packages/gis/src/infra-history/scripts/build-station-outlook.ts
 */
import { infraHistoryKeys } from "../keys";
import { buildStationOutlook } from "../station-outlook";

import { readVerifiedTables, writeLocalR2 } from "./growth-evidence";

async function main(): Promise<void> {
  const { checks, tables: [prefectures, stations] } = await readVerifiedTables("geo-railway-station-area-2050", ["prefectures.csv", "stations.csv"]);
  const file = buildStationOutlook(prefectures, stations);
  const bytes = writeLocalR2(infraHistoryKeys.outlook("railway"), file);
  console.log(`[station-outlook] 47 県 / 比べた駅 ${file.national.compared} / 半分以下 ${file.national.half} / ${(bytes / 1024).toFixed(0)} KB (検算 ${checks} 件)`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
