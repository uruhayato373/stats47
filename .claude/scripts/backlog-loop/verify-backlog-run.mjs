#!/usr/bin/env node
/**
 * run の成果を検査する CLI。CI の verify step と `/process-backlog` の最後で必ず通す。
 *
 *   node .claude/scripts/backlog-loop/verify-backlog-run.mjs --base <git-ref> [--queued A,B]
 *
 * 検査:
 *   1. バックログから消えた ID に gate.pass=true の裏付けがあるか (無ければ fail)
 *   2. 変更パスが許可リスト内か (improvements / memory / learned / .env は禁止)
 *   3. 処理対象の結果が記録されたか (1 件も無ければ fail。一部だけなら、済んだ分を捨てないよう警告に留める)
 *
 * `--base` は run 開始時点の ref (CI では処理前の HEAD)。そこからの差分で before を得る。
 * 判定は git diff の行ではなく **パーサで得た ID 集合の差**で行う (書式変更を削除と誤認しない)。
 *
 * 正典: `.claude/rules/backlog-loop.md`
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { unrecordedIds, verifyRemovals, verifyChangedPaths } = require('./verify-core.cjs');
const { openBacklogIds, parseBacklog } = require('../../../packages/ops/src/management/backlog-lib.cjs');
const { emptyLedger, normalizeLedger } = require('./ledger-core.cjs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const LEDGER_PATH = path.join(ROOT, '.claude/state/backlog-loop/ledger.json');

const TRACKED = ['.claude/todo/backlog.md'];

function getArg(flag, fallback = null) {
  const i = process.argv.indexOf(flag);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : fallback;
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function fileAt(ref, rel) {
  try {
    return git(['show', `${ref}:${rel}`]);
  } catch {
    return null;
  }
}

function changedPaths(base) {
  const out = [];
  // base からの差分 (commit 済み) と working tree の両方を見る
  try {
    out.push(...git(['diff', '--name-only', base, 'HEAD']).split('\n').filter(Boolean));
  } catch {
    /* base==HEAD なら空 */
  }
  const porcelain = git(['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  for (const rec of porcelain.split('\0')) {
    if (!rec) continue;
    const p = rec.slice(3).trim();
    if (p) out.push(p);
  }
  return [...new Set(out)];
}

export function main() {
  const base = getArg('--base');
  if (!base) {
    console.error('❌ --base <git-ref> が要る (run 開始時点の HEAD)');
    process.exit(1);
  }
  const queuedArg = getArg('--queued');
  const queuedIds = queuedArg ? queuedArg.split(',').map((s) => s.trim()).filter(Boolean) : null;

  const { ledger } = normalizeLedger(
    fs.existsSync(LEDGER_PATH) ? JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8')) : emptyLedger(),
  );

  const files = [];
  for (const rel of TRACKED) {
    const before = fileAt(base, rel);
    if (before === null) continue;
    const abs = path.join(ROOT, rel);
    const after = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
    files.push({ sourceFile: rel, before, after });
  }

  const removal = verifyRemovals({ files, ledger, queuedIds });
  const paths = verifyChangedPaths(changedPaths(base));

  let failed = false;

  if (!paths.ok) {
    failed = true;
    console.error('❌ 触ってはいけないパスが変更されている:');
    for (const v of paths.violations) console.error(`   ${v.path} — ${v.reason}`);
  }

  if (!removal.ok) {
    failed = true;
    console.error('❌ 削除の裏付けが取れない:');
    for (const f of removal.findings) console.error(`   [${f.kind}] ${f.detail}`);
  }

  const ledgerBefore = fileAt(base, path.relative(ROOT, LEDGER_PATH));
  const unrecorded = queuedIds
    ? unrecordedIds({ before: ledgerBefore ? normalizeLedger(JSON.parse(ledgerBefore)).ledger : emptyLedger(), after: ledger, queuedIds })
    : [];
  if (unrecorded.length > 0) {
    if (unrecorded.length === queuedIds.length) failed = true;
    console.error(`${failed ? '❌' : '::warning::'} 結果が記録されていない: ${unrecorded.join(', ')}`);
  }

  if (failed) {
    console.error('');
    console.error('   → 行削除は ledger に gate.pass=true の completed attempt がある ID だけに許される。');
    console.error('      機械ゲートを実行していないなら、行を戻して attempt を failed/deferred で記録すること。');
    process.exit(1);
  }

  // 「成功」と「解消」は別。1 枚も閉じなかった run を、緑の印だけで見過ごさない
  const closed = files.flatMap((f) => {
    const still = openBacklogIds(parseBacklog(f.after));
    return parseBacklog(f.before).flatMap((c) => (c.id && !still.has(c.id) ? [c.id] : []));
  });
  console.log(`✓ backlog-loop verify OK (対象 ${files.length} ファイル / queued ${queuedIds?.length ?? 0} 件 / 閉じた ${closed.length} 件)`);
  if (queuedIds?.length && closed.length === 0) console.log('::warning::この run で閉じたカードは 0 件');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- 閉じたカード: ${closed.length} 件${closed.length ? ` (${closed.join(', ')})` : ''}\n`);
  return { removal, paths };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
