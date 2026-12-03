/**
 * 収益の明細 (data/revenue/daily/<channel>-<YYYY-MM>.json) へ、取得 1 回分 (start〜end の全行) を書く。
 *
 * 週次の取得 (summarize.mjs) と過去分の取得 (backfill-revenue.mjs・write-adsense-daily.mjs) が同じ処理で書く。
 * - 月ごとに分け、取り直した範囲の既存の行は捨てて入れ替える (revenue-rollup.mjs の partitionByMonth / mergeDaily)
 * - 全部の月が Schema に合ってから書く (途中の月だけ書かない)
 * - 行の無い日も coverage に入れば 0 として読まれるので、取得していない範囲を batch に入れない
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../../config/datasets.mjs";
import { assertDatasetShape } from "../datasets/dataset-shape.mjs";
import { dailyFileName, mergeDaily, partitionByMonth } from "./revenue-rollup.mjs";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

/**
 * @param {{channel:string, start:string, end:string, rows:Array<object>, observedAt:string, evidenceSha256?:string}} batch
 * @param {{root?:string}} [opts]
 * @returns {{months:string[], rows:number}} 書いた月と行数
 */
export function writeDailyBatch(batch, { root = DEFAULT_ROOT } = {}) {
  const parts = partitionByMonth(batch);
  const docs = parts.map((part) => {
    const path = join(root, datasetDir("revenue.daily"), `${dailyFileName(part.channel, part.month)}.json`);
    const doc = mergeDaily(existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null, part);
    assertDatasetShape("revenue.daily", doc);
    return { path, doc };
  });
  for (const { path, doc } of docs) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${JSON.stringify(doc, null, 2)}\n`);
  }
  return { months: parts.map((p) => p.month), rows: batch.rows.length };
}
