import { isPrefectureAreaCode } from "@stats47/area";
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
/**
 * 配色の台帳。指標 × 粒度ごとに、連続か 5 段階か・一方向か発散かを R2 の値から決めて持つ。
 * 指標定義は人が決める色相と基準値、この台帳は値が決める段階 (正規化。結合は metricPresentation)。
 *
 *   npx tsx packages/ops/src/metrics/build-color-policies.ts   # R2 から作り直す (週次の CI)
 *   検査は check-color-policies.ts (通信なし)
 *
 * 判定の規則の正本は packages/types/src/color-policy.ts。取得できなかった指標は前回の行を残す。
 */
import fs from 'node:fs';
import path from 'node:path';

import { datasetPath } from '../../../../config/datasets.mjs';
import { buildMunicipalityEntityPolicy, resolveWardModeAreas } from '../../../area/src/municipalities';
import { listAllMetrics } from '../../../data-configs/src/registry';
import { COLOR_GRAINS, colorPolicyRow, type ColorGrain, type ColorPolicyRow, type ColorPolicySkip } from '../../../types/src/color-policy';
import { R2_PUBLIC_BASE_URL } from '../../../types/mirror/site-config.cjs';
import { summaryOf, type Ledger } from './check-color-policies';

const ROOT = path.resolve(__dirname, '../../../..');
const LEDGER = path.join(ROOT, datasetPath('ranking.color-policies'));
const R2 = process.env.R2_PUBLIC_FETCH_URL || R2_PUBLIC_BASE_URL;
const CONCURRENCY = 12;
const FETCH_TIMEOUT_MS = 20000;
const MIN_AREAS = 10;
const PROGRESS_EVERY = 250;
// More failures than this means R2 or the network is down, not that metrics are missing.
const MAX_FAILURE_SHARE = 0.02;
// 旧実装は集計コード 48〜99 も受け入れていたので、その境界を保つ (載せ替えで挙動を変えないため).
const PREFECTURE_CODE = { test: (code: string) => isPrefectureAreaCode(code) || /^(4[89]|[5-9]\d)000$/.test(code) };

type ValueRow = { areaCode: string; yearCode: string; value: number | null };

/** The latest year with enough areas, and its values. */
export function latestValues(rows: ValueRow[], inSet: (code: string) => boolean) {
  const byYear = new Map<string, number[]>();
  for (const row of rows) {
    if (typeof row.value !== 'number' || !Number.isFinite(row.value) || !inSet(row.areaCode)) continue;
    byYear.set(row.yearCode, [...(byYear.get(row.yearCode) ?? []), row.value]);
  }
  const year = [...byYear.keys()].filter((y) => byYear.get(y)!.length >= MIN_AREAS).sort().pop();
  return year ? { year, values: byYear.get(year)! } : null;
}

const sortRows = (policies: ColorPolicyRow[]) => [...policies].sort((a, b) => a.metricKey.localeCompare(b.metricKey) || COLOR_GRAINS.indexOf(a.grain) - COLOR_GRAINS.indexOf(b.grain));

async function fetchRows(key: string, entity: 'prefecture' | 'city'): Promise<ValueRow[] | 'missing' | 'failed'> {
  try {
    const res = await fetch(`${R2}/${statsR2Key(key, entity)}`, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (res.status === 404) return 'missing';
    if (!res.ok) return 'failed';
    return ((await res.json()) as { rows?: ValueRow[] }).rows ?? 'missing';
  } catch {
    return 'failed';
  }
}

async function build() {
  const previous: ColorPolicyRow[] = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, 'utf8')).policies : [];
  const policy = buildMunicipalityEntityPolicy();
  const merged = resolveWardModeAreas(policy, 'merged').codes;
  const split = resolveWardModeAreas(policy, 'split').codes;
  const wards = new Set([...split].filter((code) => !merged.has(code)));
  const metrics = listAllMetrics().filter((metric) => metric.isActive !== false);
  const rows: ColorPolicyRow[] = [];
  const skips: ColorPolicySkip[] = [];
  let failures = 0, next = 0;
  const keep = (key: string, grain: ColorGrain) => rows.push(...previous.filter((row) => row.metricKey === key && row.grain === grain));
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < metrics.length) {
      const metric = metrics[next++];
      if (next % PROGRESS_EVERY === 0) console.log(`${next} / ${metrics.length} 指標`);
      let failed = false, hasValues = false;
      const add = (grain: ColorGrain, found: ReturnType<typeof latestValues>) => {
        if (found) rows.push(colorPolicyRow(metric.key, grain, metric.visualization, found.year, found.values));
      };
      const prefecture = await fetchRows(metric.key, 'prefecture');
      if (prefecture === 'failed') { failed = true; failures++; keep(metric.key, 'prefecture'); } else if (prefecture !== 'missing') hasValues = true, add('prefecture', latestValues(prefecture, (code) => PREFECTURE_CODE.test(code)));
      const cities = await fetchRows(metric.key, 'city');
      if (cities === 'failed') { failed = true; failures++; keep(metric.key, 'municipality-merged'); keep(metric.key, 'municipality-split'); }
      else if (cities !== 'missing') {
        hasValues = true;
        add('municipality-merged', latestValues(cities, (code) => merged.has(code)));
        // A metric without ward values cannot be split: all-zero wards are unaggregated, not zero.
        const hasWards = cities.some((row) => wards.has(row.areaCode) && typeof row.value === 'number' && row.value !== 0);
        if (hasWards) add('municipality-split', latestValues(cities, (code) => split.has(code)));
      }
      // Workers share rows, so the check is by key rather than by how far the array grew.
      if (!rows.some((row) => row.metricKey === metric.key)) skips.push({ metricKey: metric.key, reason: failed ? 'fetch-failed' : hasValues ? 'too-few-areas' : 'no-values' });
    }
  }));
  if (failures > metrics.length * 2 * MAX_FAILURE_SHARE) throw new Error(`R2 の取得失敗が多すぎる (${failures} 件)。台帳を更新しない`);
  const policies = sortRows(rows);
  const skipped = [...skips].sort((a, b) => a.metricKey.localeCompare(b.metricKey));
  const ledger: Ledger = { schemaVersion: 1, summary: summaryOf(policies, skipped), skipped, policies };
  fs.mkdirSync(path.dirname(LEDGER), { recursive: true });
  // 1 行 1 件で書く。字下げ付きだと 4,010 行で 1 MiB を超え、repo hygiene の LARGE_FILE が develop と PR の検査を止めた (2026-12-10)。
  const lines = (items: readonly unknown[]) => `[\n${items.map((item) => `    ${JSON.stringify(item)}`).join(',\n')}\n  ]`;
  fs.writeFileSync(LEDGER, `{\n  "schemaVersion": ${ledger.schemaVersion},\n  "summary": ${JSON.stringify(ledger.summary)},\n  "skipped": ${lines(skipped)},\n  "policies": ${lines(policies)}\n}\n`);
  console.log(`配色の台帳: ${policies.length} 行・取得失敗 ${failures}`, ledger.summary);
}

if (process.argv[1]?.endsWith('build-color-policies.ts')) build().catch((error) => { console.error(error); process.exit(1); });
