import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import analysesLedger from '../../../data/geo/analyses/analyses.json';
import lifecycleLedger from '../../../data/geo/analyses/content-lifecycle.json';
import {
  BUSINESS_PLAN_KPI_TIERS,
  BUSINESS_PLAN_MEASUREMENT_STATUSES,
  BUSINESS_PLAN_METRICS,
  buildKpiTree,
} from '../src/business-plan';
import {
  GEO_CONTENT_LIFECYCLE,
  GEO_LIFECYCLE_ALL_ANALYSES,
  validateGeoAnalyses,
  validateGeoContentIds,
  validateGeoContentLifecycle,
} from '../src/geo';
import { datasetPath } from "../../../config/datasets.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..'
);
const errors: string[] = [];

function unique<T>(items: readonly T[], label: string): void {
  if (new Set(items).size !== items.length)
    errors.push(`${label}: 重複があります`);
}

unique(
  BUSINESS_PLAN_METRICS.map((item) => item.id),
  'metric.id'
);
for (const metric of BUSINESS_PLAN_METRICS) {
  if (!BUSINESS_PLAN_MEASUREMENT_STATUSES.includes(metric.measurementStatus)) {
    errors.push(`metric:${metric.id}: measurementStatus が不正です`);
  }
  if (metric.kpiTier && !BUSINESS_PLAN_KPI_TIERS.includes(metric.kpiTier)) {
    errors.push(`metric:${metric.id}: kpiTier が不正です`);
  }
}
{
  const kpiTree = buildKpiTree(BUSINESS_PLAN_METRICS);
  if (kpiTree.filter((node) => node.tier === 'nsm').length !== 1) {
    errors.push('KPI ツリー: kpiTier=nsm の metric はちょうど1つにする');
  }
  // 施策・レーン表・計測サイクルはこの写しを読む。metrics.json だけ直して再生成を忘れると参照検査が古い id 集合で走る
  const kpiTreeRel = datasetPath("business-plan.state");
  const kpiTreePath = path.join(repoRoot, kpiTreeRel);
  const expected = JSON.stringify(kpiTree);
  const actual = fs.existsSync(kpiTreePath)
    ? JSON.stringify(JSON.parse(fs.readFileSync(kpiTreePath, 'utf8')).nodes)
    : null;
  if (actual !== expected) {
    errors.push(
      `KPI ツリー: ${kpiTreeRel} が metrics.json とずれている。\`npm run business-plan:build-state\` で再生成する`
    );
  }
}

// Geo (CI はこの検査を通して Geo の機械検査も回す)
errors.push(...validateGeoAnalyses(GEO_LIFECYCLE_ALL_ANALYSES));
errors.push(
  ...validateGeoContentIds({
    lifecycleContentKeys: Object.keys(lifecycleLedger.contents),
    baselineContentId: lifecycleLedger.baselineAnalysis.contentId,
    analyses: Object.entries(analysesLedger.analyses).map(([id, analysis]) => ({
      id,
      contentId: analysis.contentId,
    })),
  })
);
errors.push(...validateGeoContentLifecycle(GEO_CONTENT_LIFECYCLE, GEO_LIFECYCLE_ALL_ANALYSES));

if (errors.length > 0) {
  console.error(errors.map((error) => `❌ ${error}`).join('\n'));
  console.error(`\nKPI 定義と Geo の検証: ${errors.length} error(s)`);
  process.exitCode = 1;
} else {
  console.log(
    `✅ KPI 定義: ${BUSINESS_PLAN_METRICS.length} metrics / KPI ツリー ${buildKpiTree(BUSINESS_PLAN_METRICS).length} nodes / Geo ${GEO_LIFECYCLE_ALL_ANALYSES.length} 分析`
  );
}
