#!/usr/bin/env node
/**
 * 週次の計測記録と記事台帳を SQL で引く (読み取り専用・ファイルに書かない)。
 *
 *   npm run metrics:sql -- --tables
 *   npm run metrics:sql -- "select surface, sum(clicks) c from gsc_pages_7d where week = '2026-W50' group by 1 order by 2 desc"
 *   npm run metrics:sql -- --file <クエリ.sql> [--limit 0] [--format json]
 *
 * 表の定義と期間の注意: packages/ops/src/metrics/snapshot-sql.mjs
 */
import { readFileSync } from "node:fs";
import { PROJECT_ROOT, toCsv } from "../../../packages/ops/src/metrics/lib/auth.mjs";
import { TABLES, parseSqlArgs, querySnapshots } from "../../../packages/ops/src/metrics/snapshot-sql.mjs";

try {
  const opts = parseSqlArgs(process.argv.slice(2));
  if (opts.tables) {
    for (const [name, { columns }] of Object.entries(TABLES)) console.log(`${name} (${columns.join(", ")})`);
  } else {
    const { rows, warnings } = querySnapshots(PROJECT_ROOT, opts.sql || readFileSync(opts.file, "utf8"));
    const shown = opts.limit ? rows.slice(0, opts.limit) : rows;
    process.stdout.write(opts.format === "json" ? `${JSON.stringify(shown, null, 2)}\n` : shown.length ? toCsv(shown, Object.keys(shown[0])) : "");
    for (const warning of warnings) console.error(`[注意] ${warning}`);
    if (!rows.length) console.error("[注意] 該当する行が無い");
    if (shown.length < rows.length) console.error(`[注意] ${rows.length} 行のうち ${shown.length} 行を表示した (全件は --limit 0)`);
  }
} catch (error) {
  console.error(`[metrics:sql] ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
