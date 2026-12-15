// npm run estat:ssds-observations -- --out /tmp/ssds.json
// 台帳の候補全件を、検証済みの写しだけから照合。API へのフォールバック・書き戻しなし。
import fs from "node:fs";
import { datasetPath } from "../../../config/datasets.mjs";
import { readSnapshot } from "../../../packages/data-configs/scripts/lib/estat-table-reader.ts";
import { inspectPrefectureSeries } from "../../../packages/ops/src/estat/ssds-observations.mjs";

const out = process.argv[2] === "--out" && process.argv[3];
if (!out) throw new Error("--out <path> を指定してください");
const { generatedAt, queue } = JSON.parse(fs.readFileSync(datasetPath("estat.expansion-queue"), "utf8"));
const pending = queue.filter(x => x.status === "candidate");
const results = [];
let cursor = 0;
async function inspect() {
  while (cursor < pending.length) {
    const i = cursor++;
    const { id, statsDataId, cdCat01 } = pending[i];
    const snapshot = await readSnapshot({ kind: "estat", statsDataId, cdCat01 });
    if (!snapshot) throw new Error(`未収録の統計表: ${statsDataId}`);
    const rows = snapshot.response.GET_STATS_DATA.STATISTICAL_DATA.DATA_INF.VALUE;
    results[i] = { id, manifest: snapshot.source.manifestSha256, ...inspectPrefectureSeries(rows) };
    if ((i + 1) % 500 === 0) console.error(`照合中 ${i + 1}/${pending.length}`);
  }
}
await Promise.all(Array.from({ length: 5 }, inspect));
fs.writeFileSync(out, JSON.stringify({ generatedAt, results }) + "\n");
console.log({ checked: results.length, latestComplete: results.filter(x => x.latestComplete).length });
