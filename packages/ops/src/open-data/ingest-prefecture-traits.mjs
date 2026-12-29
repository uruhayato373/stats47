#!/usr/bin/env node
/**
 * 「都道府県の特徴」の指標を官公庁の公開原本から 47 県の値にする (backlog PREF-TRAITS-01)。
 *
 * 原本は SHA-256 で固定し、公開ファイルが差し替わったら止まる。表の読み方と検算は lib/parse-prefecture-traits.mjs。
 * R2 へは書かない。--out は external-metric-ingest.yml が読む報告 (上げるキーと中身の SHA-256)。
 *
 *   node --import tsx packages/ops/src/open-data/ingest-prefecture-traits.mjs --write-local [--metric <key> ...] [--src-dir <dir>] [--out <report>]
 *   --src-dir を省くと一時フォルダへ取得して最後に消す。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { assertRows, loadMetricConfig } from './ingest-source-files.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';
import { pdfText } from './lib/parse-culture-tourism.mjs';
import {
  parseActiveVolcanoes, parseBuriedCulturalProperty, parseHighestPoints, parseIslandCounts, parseMountainSummits,
} from './lib/parse-prefecture-traits.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

/** 原典の組。files は公開ファイルと SHA-256、year は値の年、build は指標 → { values: 県コード → 値, total } を返す。 */
export const GROUPS = {
  buriedCulturalProperty: {
    year: '2021',
    files: {
      'buried-sites.pdf': { url: 'https://www.bunka.go.jp/seisaku/bunkazai/shokai/pdf/93717701_02.pdf', sha256: '6b4081112c71bce92595c7618e3ac69087327e1ab2dbddb86d3431721a792bb8' },
    },
    metrics: ['archaeological-site-count', 'kofun-count', 'castle-ruin-count', 'shell-mound-count'],
    build: ({ file }) => parseBuriedCulturalProperty([1, 2, 3].map((page) => pdfText(file('buried-sites.pdf'), page))),
  },
  activeVolcano: {
    year: '2026',
    files: {
      'active-volcanoes.pdf': { url: 'https://www.data.jma.go.jp/vois/data/filing/souran/main/kakkazanrisut_b.pdf', sha256: '4766a125ce081dbeddb8fc934dc6108c321214e2157691443c813c054639c6fe' },
    },
    metrics: ['active-volcano-count'],
    build: ({ file }) => ({ 'active-volcano-count': parseActiveVolcanoes([1, 2].map((page) => pdfText(file('active-volcanoes.pdf'), page)).join('\n')) }),
  },
  mountainSummit: {
    year: '2026',
    files: {
      'mountains.csv': { url: 'https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/1003zan20260331.csv', sha256: '461f7c5fddc3d4a947a6acb3335e5f73e3dfb3e1f0d8a8acb285e1bcac2ca8fc' },
    },
    metrics: ['major-mountain-summit-count'],
    build: ({ file }) => ({ 'major-mountain-summit-count': parseMountainSummits(fs.readFileSync(file('mountains.csv')), 1059) }),
  },
  highestPoint: {
    year: '2025',
    files: {
      'highest-points.pdf': { url: 'https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/todofuken.pdf', sha256: 'efadd5c0acc144d83cd2bc1ce81bf8ba3c13d299feacf66cca71c08dc25ed59b' },
    },
    metrics: ['highest-point-elevation'],
    build: ({ file }) => ({ 'highest-point-elevation': parseHighestPoints(pdfText(file('highest-points.pdf'), 1)) }),
  },
  island: {
    year: '2022',
    files: {
      'islands.xlsx': { url: 'https://www.stat.go.jp/data/nenkan/75nenkan/zuhyou/y750102000.xlsx', sha256: '039d1a6619c9bf6d5e7b95393fa488476d086872df39505af6c42c3468e664ad' },
    },
    metrics: ['island-count'],
    build: async ({ file }) => ({ 'island-count': await parseIslandCounts(fs.readFileSync(file('islands.xlsx'))) }),
  },
};
export const METRIC_KEYS = Object.values(GROUPS).flatMap((g) => g.metrics);

async function ensureFile(destination, { url, sha256: expected }) {
  if (!fs.existsSync(destination)) {
    const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
    assert.ok(response.ok, `HTTP ${response.status} ${url}`);
    fs.writeFileSync(destination, Buffer.from(await response.arrayBuffer()));
  }
  assert.equal(sha256(fs.readFileSync(destination)), expected, `${url}: SHA-256 が違う (公開ファイルが差し替わった)`);
}

export async function ingest({ metrics = METRIC_KEYS, srcDir, root = ROOT, writeLocal = false, out, loadConfig = loadMetricConfig }) {
  for (const key of metrics) assert.ok(METRIC_KEYS.includes(key), `知らない指標 ${key}`);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'prefecture-traits-'));
  try {
    const built = [];
    for (const group of Object.values(GROUPS).filter((g) => g.metrics.some((key) => metrics.includes(key)))) {
      const dir = srcDir ?? scratch;
      fs.mkdirSync(dir, { recursive: true });
      await Promise.all(Object.entries(group.files).map(([name, spec]) => ensureFile(path.join(dir, name), spec)));
      const series = await group.build({ file: (name) => path.join(dir, name) });
      for (const key of group.metrics.filter((k) => metrics.includes(k))) {
        const { values, total } = series[key];
        const config = loadConfig(key, root);
        const rows = PREFECTURES.map((p) => ({ areaName: p.prefName, yearCode: group.year, value: values[p.prefCode] }));
        assertRows(config, rows);
        built.push({ key, rows, config, total });
      }
    }
    // 全指標の検査が通ってから書く
    const outDir = writeLocal ? path.join(root, '.local/r2/app/stats') : path.join(scratch, 'stats');
    const files = built.map(({ key, rows, config, total }) => {
      const { outPath } = writeStatsValues({ metricKey: key, unit: config.unit, rows, yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir });
      const content = fs.readFileSync(outPath);
      parseStatsValuesPayload(JSON.parse(String(content)));
      return { key: statsR2Key(key, 'prefecture'), sha256: sha256(content), rows: rows.length, publishedTotal: total };
    });
    const report = { status: 'PASS', generatedAt: new Date().toISOString(), localStaged: writeLocal, metrics: files.length, files };
    if (out) writeJson(path.resolve(root, out), report);
    return report;
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    metric: { type: 'string', multiple: true }, 'src-dir': { type: 'string' }, 'write-local': { type: 'boolean', default: false }, out: { type: 'string' },
  } });
  const report = await ingest({ metrics: options.metric, srcDir: options['src-dir'] && path.resolve(options['src-dir']), writeLocal: options['write-local'], out: options.out });
  console.log(JSON.stringify(report, null, 1));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
