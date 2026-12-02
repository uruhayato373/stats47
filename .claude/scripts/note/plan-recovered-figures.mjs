#!/usr/bin/env node
// 回収記事 (recovered-n…) の無料ランキング記事について、固定コピーの chart-data・型の画像・差し替え計画 plan.json を作る (読み取りのみ)。
// 本体は packages/ops/src/note/recovered-figure-plan.mjs。note・R2 へは書かない。
//   node .claude/scripts/note/plan-recovered-figures.mjs [--keys k1,k2] --out <dir>
//   node .claude/scripts/note/update-note-body-figures.mjs --plan <dir>/plan.json      # dry-run
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { datasetDir, datasetPath } from '../../../config/datasets.mjs';

import { fetchNoteDetail } from '../../../packages/ops/src/note/cover-storage.mjs';
import { noteKeyFromUrl } from '../../../packages/ops/src/note/patch-note-paid-landing.mjs';
import {
  Blocked, buildRecoveredChartData, buildReplacements, checkBodyAgainstCopy, metricIsUnitless, targetRankingKey,
} from '../../../packages/ops/src/note/recovered-figure-plan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const argv = process.argv.slice(2);
const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : null);
const out = arg('--out');
if (!out) { console.error('ERROR: --out <dir> が要る'); process.exit(1); }
const outDir = path.resolve(out);
const only = arg('--keys')?.split(',').map((k) => k.trim()).filter(Boolean);

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const ledger = readJson(datasetPath('note.articles'));
const audit = new Map(readJson(path.join(datasetDir('note.cover-rollout'), 'published-audit-latest.json')).articles.map((a) => [a.key, a]));
const fetchJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
};

const targets = (Array.isArray(ledger) ? ledger : ledger.articles).filter((a) => {
  if (only) return only.includes(a.key);
  const au = audit.get(a.key);
  return a.key.startsWith('recovered-n') && !a.isPaid && au?.isRankingArticle && !au.hasChartData;
});

const plan = { articles: [] };
const rows = [];
for (const article of targets) {
  const row = { key: article.key, rankingKey: '-', year: '-', slots: '-', status: 'ready' };
  try {
    if (article.isPaid) throw new Blocked('paid');
    row.rankingKey = targetRankingKey(article);
    const au = audit.get(article.key);
    const chart = await buildRecoveredChartData(article, { fetchJson, year: au?.year, unitless: metricIsUnitless(row.rankingKey, { root: ROOT }) });
    row.year = chart._meta.year;
    const detail = await fetchNoteDetail(noteKeyFromUrl(article.noteUrl));
    if (detail.status !== 'published') throw new Blocked('not-published');
    const body = String(detail.body ?? '');
    checkBodyAgainstCopy(body, chart);
    const dir = path.join(outDir, article.key);
    const files = { map: path.join(dir, 'choropleth-map-1080x1080.png'), top: path.join(dir, 'chart-x-1200x630.png'), region: path.join(dir, 'boxplot-1200x630.png') };
    const built = buildReplacements(body, files);
    row.slots = built.slots.join('+');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'chart-data.json'), `${JSON.stringify(chart, null, 2)}\n`);
    execFileSync(process.execPath, [path.join(ROOT, 'node_modules/tsx/dist/cli.mjs'), path.join(ROOT, '.claude/scripts/note/build-ranking-type-images.ts'), '--chart-data', path.join(dir, 'chart-data.json'), '--out', dir], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    for (const f of Object.values(files)) if (!fs.existsSync(f)) throw new Blocked('render-failed', path.basename(f));
    plan.articles.push({ key: article.key, replacements: built.replacements, untouched: built.untouched });
    if (built.untouched.length) row.status = `ready (他の画像 ${built.untouched.length} 枚は触らない)`;
  } catch (error) {
    row.status = error instanceof Blocked ? `blocked: ${error.message}` : `error: ${error.message}`;
  }
  rows.push(row);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'plan.json'), `${JSON.stringify(plan, null, 2)}\n`);
console.log(['key', 'rankingKey', 'year', 'slots', 'status'].join(' | '));
for (const r of rows) console.log([r.key, r.rankingKey, r.year, r.slots, r.status].join(' | '));
const count = (re) => rows.filter((r) => re.test(r.status)).length;
console.log(`\n計 ${rows.length} 件 / ready ${count(/^ready/)} / blocked ${count(/^blocked/)} / error ${count(/^error/)}`);
console.log(`plan: ${path.join(outDir, 'plan.json')}`);
