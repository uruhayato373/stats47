#!/usr/bin/env node
/**
 * critic-findings-digest.mjs — critic の指摘の台帳を型ごとに数え、繰り返す型を backlog に起票する。
 *
 * 窓 (windowDays) の中で、同じ型の BLOCK/MAJOR が minArticles 本以上の記事に出たら、
 * `CRITIC-PATTERN-<型>` のカードを 🟡 に 1 枚足す (載せるかどうかは共通の起票の選別が決める)。
 * カードを閉じるときは、型を規約か gate に入れて `.claude/config/critic-finding-types.json` に
 * promotedAt を書く。以後はその日より後の指摘だけを数える。
 *
 * Usage:
 *   node .claude/scripts/blog/critic-findings-digest.mjs            # 要約を書き、起票する
 *   node .claude/scripts/blog/critic-findings-digest.mjs --dry-run  # 起票するカードを表示するだけ
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../config/datasets.mjs";
import { createStore, describeHeld, maxOpenFor } from "../backlog-loop/backlog-store.mjs";
import { aggregateByType, LEDGER_DIRNAME, planPatternCards, readLedgerRows, renderLatest } from "./lib/critic-findings.mjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BLOG_DIR = datasetDir("blog.operations");
const LATEST = path.join(PROJECT_ROOT, BLOG_DIR, "critic-findings-LATEST.md");
const CARD_PREFIX = "CRITIC-PATTERN";
const CONFIG = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, ".claude/config/critic-finding-types.json"), "utf8"));
const DRY_RUN = process.argv.includes("--dry-run");
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const rows = readLedgerRows(path.join(PROJECT_ROOT, BLOG_DIR));
const settings = { today, windowDays: CONFIG.windowDays, minArticles: CONFIG.minArticles, types: CONFIG.types };
const aggregate = aggregateByType(rows, settings);

// 開いているカード・統合済み・見送り済みの照合と枚数の上限は、共通の起票の選別 (backlog-intake.cjs) が持つ
const drafts = planPatternCards(aggregate, { ...settings, ledgerPath: `${BLOG_DIR}/${LEDGER_DIRNAME}/` });
const { accepted, held, inserted } = createStore().fileAuto(drafts, {
  prefix: CARD_PREFIX,
  maxOpen: maxOpenFor(CARD_PREFIX),
  today,
  dryRun: DRY_RUN,
});
const heldLines = describeHeld(held).join("\n");

if (DRY_RUN) {
  console.log(renderLatest(aggregate, { ...settings, totalRows: rows.length }));
  console.log(accepted.length ? accepted.map((card) => card.markdown).join("\n\n") : "[dry-run] 起票なし");
} else {
  fs.writeFileSync(LATEST, renderLatest(aggregate, { ...settings, totalRows: rows.length }));
  console.log(`[ok] 型 ${aggregate.length} 種 / 起票 ${inserted.length} 枚${inserted.length ? ` (${inserted.join(", ")})` : ""}`);
}
if (held.length) console.log(`載せなかった型 ${held.length} 種 (台帳に残る):\n${heldLines}`);
