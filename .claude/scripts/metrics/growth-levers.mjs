#!/usr/bin/env node
/**
 * 今週どの施策に張るかの表を出す (LLM を使わない)。計算は packages/ops/src/metrics/growth-levers.mjs。
 *
 *   node .claude/scripts/metrics/growth-levers.mjs [--week YYYY-Www] [--json]
 *
 * 入力: data/adsense/history-page-{surfaces,types}.csv (週次の CI が書く) と .claude/todo/{backlog,annual}.md のカード。
 * 使い手: スキル .claude/skills/management/growth-levers/SKILL.md (agent growth-orchestrator)。
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetPath } from "../../../config/datasets.mjs";
import { readGrowth, decisionReport } from "../../../packages/ops/src/metrics/decision-report.mjs";
import { readReviewQueue } from "../../../packages/ops/src/metrics/decision-records.mjs";
import { renderGrowthLevers } from "../../../packages/ops/src/metrics/growth-levers.mjs";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../../..");
const require = createRequire(import.meta.url);
const { parseAnnual, parseBacklog } = require("../../../packages/ops/src/management/backlog-lib.cjs");

const args = process.argv.slice(2);
const weekIndex = args.indexOf("--week");

const read = file => readFileSync(join(ROOT,file),"utf8");
const cards = [
  ...parseBacklog(read(datasetPath("agent.todo-backlog"))),
  ...parseAnnual(read(datasetPath("agent.todo-annual"))),
];
if (weekIndex>=0 && !args[weekIndex+1]) throw Error("--week YYYY-Www");
if (weekIndex>=0) {
  const result=readGrowth(read,cards,args[weekIndex+1]);
  console.log(args.includes("--json") ? JSON.stringify(result,null,2) : renderGrowthLevers(result));
} else {
  const d=decisionReport(read,cards);
  const effects=readReviewQueue(ROOT,d.week);
  if(d.stale) throw Error("集計終了から14日超。週次取得を確認");
  if(args.includes("--json")) console.log(JSON.stringify({...d.report,delta:d.delta,effects},null,2));
  else {
    console.log(d.week,"AdSense",d.current.yen,"円 / 国内GA4",d.jp.visits,"訪問 / 判定期限到来",effects.rows.filter(r=>r.ready).length,"件");
    if(d.delta) console.log("前週差",d.delta.difference,"円。PV増減",Math.round(d.delta.volume),"円、単価・構成",Math.round(d.delta.price),"円");
    if(["planned","running"].includes(d.trial?.status)) console.log("広告実験",d.trial.status,d.trial.name,"広告設定・公開UIを維持");
    for(const r of effects.rows.filter(r=>r.ready)) console.log(r.due,r.id,r.label??r.check);
    if(!effects.recorded) console.log("効果判定の週次記録なし。自動採否なし");
    console.log(renderGrowthLevers(d.report));
  }
}
