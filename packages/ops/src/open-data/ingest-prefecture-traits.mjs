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
import { constants } from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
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
  parseActiveVolcanoes, parseBeaches, parseBuriedCulturalProperty, parseGiProducts, parseHighestPoints, parseIslandCounts, parseLiquorLicenses,
  parseMeisui, parseMountainSummits, parseRiverLengths, parseTanada, parseWineryCounts,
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
      'mountains.csv': { legacyTls: true, url: 'https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/1003zan20260331.csv', sha256: '461f7c5fddc3d4a947a6acb3335e5f73e3dfb3e1f0d8a8acb285e1bcac2ca8fc' },
    },
    metrics: ['major-mountain-summit-count'],
    build: ({ file }) => ({ 'major-mountain-summit-count': parseMountainSummits(fs.readFileSync(file('mountains.csv')), 1059) }),
  },
  highestPoint: {
    year: '2025',
    files: {
      'highest-points.pdf': { legacyTls: true, url: 'https://www.gsi.go.jp/KOKUJYOHO/MOUNTAIN/todofuken.pdf', sha256: 'efadd5c0acc144d83cd2bc1ce81bf8ba3c13d299feacf66cca71c08dc25ed59b' },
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
  liquorLicense: {
    year: '2024',
    files: {
      'liquor-licenses.pdf': { url: 'https://www.nta.go.jp/publication/statistics/kokuzeicho/sake2024/pdf/08_menkyojosu.pdf', sha256: 'c24b6263d8e935e034e9b32b9adffe58a328f1fc35991c924fc4b81c289063ca' },
    },
    metrics: ['sake-license-count', 'shochu-license-count', 'beer-license-count', 'whisky-license-count'],
    build: ({ file }) => parseLiquorLicenses(pdfText(file('liquor-licenses.pdf'), 5), {
      'sake-license-count': 0, 'shochu-license-count': 3, 'beer-license-count': 5, 'whisky-license-count': 8,
    }),
  },
  winery: {
    year: '2024',
    files: {
      'liquor-industry.pdf': { url: 'https://www.nta.go.jp/taxes/sake/shiori-gaikyo/seizo_oroshiuri/r07/pdf/all.pdf', sha256: '74ba7c6cf6e31de420aec25515f8a790491ae357172c8b7e54737e1fc5c85a10' },
    },
    metrics: ['winery-count'],
    build: ({ file }) => ({ 'winery-count': parseWineryCounts(pdfText(file('liquor-industry.pdf'), 42)) }),
  },
  giProduct: {
    year: '2026',
    files: {
      'gi-products.html': { url: 'https://www.maff.go.jp/j/shokusan/gi_act/register/index.html', sha256: 'd6fc7b3a6357244e767a837e43e43b7884e7f3ec0623a55b7582c548300fa957' },
    },
    metrics: ['gi-product-count'],
    build: ({ file }) => ({ 'gi-product-count': parseGiProducts(fs.readFileSync(file('gi-products.html'), 'utf8'), 174) }),
  },
  meisui: {
    year: '2008',
    files: {
      'meisui-showa.html': { url: 'https://water-pub.env.go.jp/water-pub/mizu-site/meisui/list/index.html', sha256: '042e584f9223bbc49f6c5d57cccb2a8351124b914f73fc9d302ec8fe222def36' },
      'meisui-heisei.pdf': { url: 'https://www.env.go.jp/press/files/jp/11537.pdf', sha256: 'e6127f38f247c68bdad4bd255989703fef12d01b0ed7a24e65ad9ff6a1c7d915' },
    },
    metrics: ['famous-water-count'],
    build: ({ file }) => ({
      'famous-water-count': parseMeisui(
        new TextDecoder('shift_jis').decode(fs.readFileSync(file('meisui-showa.html'))),
        [1, 2, 3].map((page) => pdfText(file('meisui-heisei.pdf'), page)).join('\n'),
      ),
    }),
  },
  tanada: {
    year: '2022',
    files: {
      'tanada.pdf': { url: 'https://www.maff.go.jp/j/nousin/tanada/attach/pdf/nintei-1.pdf', sha256: '6a782219c503326a0c9dcc9a86e4a7e503b2b4dfaed6526d15b7abfadbc0df48' },
    },
    metrics: ['certified-rice-terrace-count'],
    build: ({ file }) => ({ 'certified-rice-terrace-count': parseTanada([1, 2, 3, 4].map((page) => pdfText(file('tanada.pdf'), page)).join('\n'), 271) }),
  },
  beach: {
    year: '2026',
    files: {
      'beaches.pdf': { url: 'https://www.env.go.jp/content/000409601.pdf', sha256: 'f857aa19611c066921fd9cc579df7d3f5447b1589758a9ea0d5d9987ac6818ca' },
    },
    metrics: ['bathing-beach-count'],
    build: ({ file }) => ({ 'bathing-beach-count': parseBeaches(Array.from({ length: 50 }, (_, i) => pdfText(file('beaches.pdf'), i + 4)), 731) }),
  },
  riverLength: {
    year: '2025',
    files: {
      'river-length.pdf': { url: 'https://www.mlit.go.jp/river/toukei_chousa/kasen_db/pdf/2026/4-1-3.pdf', sha256: '0c2b509cbd896814180dc42c1c532574b9f351aeed376ac4480c4cfd2284aae2' },
    },
    metrics: ['river-length'],
    build: ({ file }) => ({ 'river-length': parseRiverLengths(pdfText(file('river-length.pdf'), 1)) }),
  },
};
export const METRIC_KEYS = Object.values(GROUPS).flatMap((g) => g.metrics);

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
  assert.ok(response.ok, `HTTP ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

/**
 * 国土地理院のサーバーは古い TLS の再交渉しか持たず、fetch は ERR_SSL_UNSAFE_LEGACY_RENEGOTIATION_DISABLED で落ちる
 * (2026-12-30)。証明書は検証したままで、中身は SHA-256 で照らす。
 */
async function getLegacyTls(url) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { secureOptions: constants.SSL_OP_LEGACY_SERVER_CONNECT, signal: AbortSignal.timeout(120000) }, async (response) => {
      try {
        assert.equal(response.statusCode, 200, `HTTP ${response.statusCode} ${url}`);
        resolve(Buffer.concat(await response.toArray()));
      } catch (error) {
        reject(error);
      }
    });
    request.on('error', reject);
  });
}

async function ensureFile(destination, { url, sha256: expected, legacyTls }) {
  if (!fs.existsSync(destination)) {
    fs.writeFileSync(destination, legacyTls ? await getLegacyTls(url) : await get(url));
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
