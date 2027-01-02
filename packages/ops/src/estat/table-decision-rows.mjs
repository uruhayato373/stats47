// e-Stat の表ごとの採否 (台帳 estat.table-decision-tables) を、1 表 1 行で読み書きする。
// ファイルでは同じ採否・同じ理由の表を 1 組にまとめて持つ (1 表 1 行で持つと理由の文が表の数だけ重なり、1 MiB の上限を超えた)。
import fs from "node:fs";
import { datasetPath } from "../../../../config/datasets.mjs";

const FILE_ID = "estat.table-decision-tables";
const SCHEMA_VERSION = 1;

/** @returns {Array<{statsDataId:string,decision:string,reason:string,kind?:string,metricKeys?:string[]}>} 表番号の昇順 */
export function groupsToRows(groups) {
  const rows = groups.flatMap(({ statsDataIds, ...rest }) => statsDataIds.map((statsDataId) => ({ statsDataId, ...rest })));
  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row.statsDataId)) throw new Error(`表ごとの採否に同じ表が 2 回ある: ${row.statsDataId}`);
    seen.add(row.statsDataId);
  }
  return rows.sort((a, b) => a.statsDataId.localeCompare(b.statsDataId));
}

/** 同じ採否・理由・指標の行を 1 組にする。組は先頭の表番号の昇順で、同じ入力からは同じファイルになる */
export function rowsToGroups(rows) {
  const groups = new Map();
  for (const { statsDataId, ...rest } of [...rows].sort((a, b) => a.statsDataId.localeCompare(b.statsDataId))) {
    const key = JSON.stringify([rest.decision, rest.kind ?? null, rest.reason, rest.metricKeys ?? null]);
    if (!groups.has(key)) groups.set(key, { statsDataIds: [], ...rest });
    groups.get(key).statsDataIds.push(statsDataId);
  }
  return [...groups.values()];
}

export const readTableDecisionRows = (file = datasetPath(FILE_ID)) => groupsToRows(JSON.parse(fs.readFileSync(file, "utf8")).groups);

export function writeTableDecisionRows(rows, file = datasetPath(FILE_ID)) {
  fs.writeFileSync(file, `${JSON.stringify({ schemaVersion: SCHEMA_VERSION, groups: rowsToGroups(rows) }, null, 1)}\n`);
}
