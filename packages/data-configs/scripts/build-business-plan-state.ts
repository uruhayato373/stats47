import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { BUSINESS_PLAN_METRICS, buildKpiTree } from '../src/business-plan';
import { datasetPath } from "../../../config/datasets.mjs";
import { assertDatasetShape } from "../../ops/src/datasets/dataset-shape.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..'
);
const KPI_TREE_PATH = datasetPath("business-plan.state");

// KPI ツリーは .mjs / .cjs (計測サイクル・CI ゲート・docs:check) が TS を import せずに読むための写し。
// 時刻を含めない決定的出力にし、metrics.json とのずれは validate-business-plan.ts が検出する。
const kpiTree = { schemaVersion: 1, source: 'packages/data-configs/src/business-plan/catalog.ts', nodes: buildKpiTree(BUSINESS_PLAN_METRICS) };
// 書く前に台帳 business-plan.state の Schema で形を確かめる (合わなければ例外で止まり、書かない)
assertDatasetShape("business-plan.state", kpiTree);
const kpiTreePath = path.join(repoRoot, KPI_TREE_PATH);
fs.mkdirSync(path.dirname(kpiTreePath), { recursive: true });
fs.writeFileSync(kpiTreePath, `${JSON.stringify(kpiTree, null, 2)}\n`, 'utf8');

console.log(`✅ KPI ツリー: ${KPI_TREE_PATH} (${kpiTree.nodes.length} nodes)`);
