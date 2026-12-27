/**
 * 空港の県別ページに出す「いちばん近い空港」を作る。
 *
 * 計算はしない。`geo-analysis/growth/distance-metrics.ts airport` が検算して残した evidence を、手元の原稿から読む。
 * 公開して原稿が消えたあとは、公開 R2 の同じ記事から読む (`ingest-geo-growth-metrics.mjs` と同じ)。
 * 出力は `.local/r2/app/geo/history/airport/nearest.json`。R2 へは書かない。
 *
 *   node --import tsx packages/gis/src/infra-history/scripts/build-airport-nearest.ts
 */
import * as fs from "node:fs";
import * as path from "node:path";

import { SITE } from "@stats47/types";
import { parse } from "csv-parse/sync";

import { buildAirportNearest } from "../airport-nearest";
import { infraHistoryKeys } from "../keys";

const ROOT = path.resolve(__dirname, "../../../../..");
const SLUG = "geo-airport-distance-prefectures";
const FETCH_TIMEOUT_MS = 60_000;

async function readEvidence(name: string): Promise<string> {
  const local = path.join(ROOT, "contents/blog", SLUG, "data/evidence", name);
  if (fs.existsSync(local)) return fs.readFileSync(local, "utf8");
  const url = `${process.env.R2_PUBLIC_FETCH_URL ?? SITE.r2PublicBaseUrl}/app/blog/${SLUG}/data/evidence/${name}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.text();
}

async function main(): Promise<void> {
  const [prefectures, nearest, conservation] = await Promise.all(
    ["prefectures.csv", "nearest.csv", "conservation.json"].map(readEvidence),
  );
  const { status, passed, total } = JSON.parse(conservation) as { status: string; passed: number; total: number };
  if (status !== "PASS" || passed !== total) throw new Error(`${SLUG} の検算が PASS でない (${passed}/${total})`);
  const rows = (text: string) => parse(text, { columns: true, skip_empty_lines: true }) as Record<string, string>[];
  const file = buildAirportNearest(rows(prefectures), rows(nearest));

  const outFile = path.join(ROOT, ".local/r2", infraHistoryKeys.nearest("airport"));
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const text = `${JSON.stringify(file)}\n`;
  fs.writeFileSync(outFile, text);
  const without = Object.values(file.prefectures).filter((pref) => pref.airports === 0).length;
  console.log(`[airport-nearest] 47 県 / 定期便のある空港が無い ${without} 府県 / ${(Buffer.byteLength(text) / 1024).toFixed(0)} KB (検算 ${passed}/${total})`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
