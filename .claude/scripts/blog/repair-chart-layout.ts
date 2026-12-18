/**
 * 週次監査のSVGだけを対象に、点・棒・数値を維持して組版を補修する。
 * plan は監査時の原図からローカルで作る。CIでは入力・出力の両ダイジェストを照合し、
 * 1枚でも版が異なれば一覧を渡さない。公開は regenerate-blog-svgs の既存 exact publish。
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { CHART_THEMES } from '@stats47/types';
import { createS3ImageObjectStoreFromEnv } from '../../../packages/r2-storage/src/image-pipeline';
import {
  repairChart,
  restoreDark,
} from '../../../packages/svg-builder/src/repair-chart.mjs';
import { findChartTextIssues } from '../../../packages/svg-builder/src/lint/svg-lint.mjs';

type Entry = { key: string; dark: boolean; from: string; to: string };
const hash = (data: string | Buffer) =>
  createHash('sha256').update(data).digest('hex');
const light = (key: string) => key.replace(/-dark\.svg$/, '.svg');
function checkKey(key: string, dark: boolean) {
  if (
    typeof key !== 'string' ||
    !/^[a-z0-9-]+\/data\/[a-zA-Z0-9_-]+\.svg$/.test(key) ||
    typeof dark !== 'boolean' ||
    (dark && light(key) === key)
  )
    throw Error('invalid SVG target');
}

function output(src: string, key: string, dark: boolean) {
  if (
    !src.includes('<svg ') ||
    /<script|<foreignObject|<!DOCTYPE|<image\b|\bon\w+\s*=/i.test(src)
  )
    throw Error(key);
  const fixed = repairChart(src, key);
  const svg = dark ? restoreDark(fixed, CHART_THEMES.dark) : fixed;
  const issues = findChartTextIssues(svg);
  if (issues.overflows.length || issues.overlaps.length)
    throw Error('文字の検査に失敗: ' + key);
  return svg;
}

function save(dir: string, key: string, svg: string) {
  const dest = join(dir, key);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, svg);
}

function plan(list: string, source: string, dir: string) {
  // TSVは記事のslugから始まる画像パス、欠けた暗色版のときだけ第2列に dark と書く。
  const entries: Entry[] = [];
  for (const line of readFileSync(list, 'utf8').trim().split(/\r?\n/)) {
    const [key, mode] = line.split('\t');
    const dark = mode === 'dark';
    checkKey(key, dark);
    const src = readFileSync(join(source, dark ? light(key) : key), 'utf8');
    const issues = findChartTextIssues(src);
    const svg =
      dark || issues.overflows.length || issues.overlaps.length
        ? output(src, key, dark)
        : src;
    save(dir, key, svg);
    if (dark || src !== svg)
      entries.push({ key, dark, from: hash(src), to: hash(svg) });
  }
  console.log(Buffer.from(JSON.stringify(entries)).toString('base64'));
}

async function prepare() {
  const entries: Entry[] = JSON.parse(
    Buffer.from(readFileSync(0, 'utf8'), 'base64').toString()
  );
  if (
    !Array.isArray(entries) ||
    !entries.length ||
    entries.length > 160 ||
    new Set(entries.map((e) => e.key)).size !== entries.length
  )
    throw Error('invalid plan');
  const store = createS3ImageObjectStoreFromEnv();
  if (!store) throw Error('R2 読み込み設定なし');
  const keys: string[] = [];
  const prefix = 'app/blog/';
  let i = 0;
  async function worker() {
    while (i < entries.length) {
      const { key, dark, from, to } = entries[i++];
      checkKey(key, dark);
      const current = await store!.get(prefix + key);
      if (current && hash(current.body) === to) continue;
      if (dark && current) throw Error('暗色版が既にあります: ' + key);
      const original = dark ? await store!.get(prefix + light(key)) : current;
      if (!original || hash(original.body) !== from)
        throw Error('原図が更新されました: ' + key);
      const svg = output(original.body.toString('utf8'), key, dark);
      if (hash(svg) !== to) throw Error('プレビューと異なります: ' + key);
      save('.local/r2/app/blog', key, svg);
      keys.push(prefix + key);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  mkdirSync('.local', { recursive: true });
  writeFileSync(
    '.local/generated-blog-svg-keys.txt',
    keys
      .sort()
      .map((k) => k + '\n')
      .join('')
  );
  console.log('layout repair: ' + keys.length + ' changed / ' + entries.length);
}
if (process.argv[2] === '--plan')
  plan(process.argv[3], process.argv[4], process.argv[5]);
else
  prepare().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
