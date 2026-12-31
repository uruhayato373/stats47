#!/usr/bin/env node
/**
 * collect-local.mjs — 認証付き計測を Mac で直接取得する入口 (2026-10-19。取得はこの入口だけで、CI では取得しない)。
 *
 * 取得元ごとに、Mac の専用プロファイルからセッションを取り出し (bootstrap-session.mjs。この Mac の外へは送らない。
 * GSC だけは取り出さず、専用プロファイルの一時コピーを素の Chrome で開く)、
 * collect.mjs --vault で取得して証跡を private R2 の保管庫へ書き、最後に summarize.mjs で
 * data/authenticated/{latest,revenue-history}.json と販売台帳を更新する。git への記録は呼び元
 * (scripts/scheduled/measurement-collect-local.sh) が定期実行専用の clone で行う。
 *
 * プロファイル・.env.local (R2 の S3 資格情報)・保管庫の鍵は、対話の作業フォルダ (--main-root) のものを使う。
 * この clone の .local には置かない。
 *
 * Usage: node .claude/scripts/measurement/collect-local.mjs --main-root <作業フォルダ> [取得元...]
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fillApiKeys } from '../../../packages/ops/src/measurement/credential-store.mjs';
import { config } from 'dotenv';
import { SOURCES } from '../../../packages/ops/src/measurement/sources.mjs';
import { recordSourceResult, recordStage } from '../../../packages/ops/src/measurement/collect-run.mjs';
import { releaseFailMarks } from '../../../packages/ops/src/measurement/fail-mark.mjs';
import { datasetPath } from '../../../config/datasets.mjs';
import { tailLines } from '../../../packages/ops/src/measurement/tail-lines.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const args = process.argv.slice(2);
const mainIndex = args.indexOf('--main-root');
const MAIN_ROOT = resolve(mainIndex < 0 ? ROOT : args[mainIndex + 1]);
const selected = args.filter((a, i) => !a.startsWith('--') && (mainIndex < 0 || i !== mainIndex + 1));
const unknown = selected.filter(name => !Object.hasOwn(SOURCES, name));
if (unknown.length) throw new Error(`unknown_source: ${unknown.join(',')}`);
const names = selected.length ? selected : Object.keys(SOURCES);

config({ path: join(MAIN_ROOT, '.env.local'), quiet: true });
fillApiKeys(['R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']);
const keyFile = join(MAIN_ROOT, '.local/authenticated-measurement/vault-key');
if (!process.env.MEASUREMENT_VAULT_KEY && existsSync(keyFile)) process.env.MEASUREMENT_VAULT_KEY = readFileSync(keyFile, 'utf8').trim();
for (const key of ['MEASUREMENT_VAULT_KEY', 'R2_S3_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']) {
  if (!process.env[key]) throw new Error(`env_missing: ${key}`);
}

// summarize.mjs は実行番号 (GITHUB_RUN_ID の名前で渡す) で今回の結果だけを選ぶ。
// 呼び出し元 (measurement-collect-local.sh・auth:recover) が決めた番号があれば、同じ回の記録として残す。
const runId = /^\d{10,20}$/.test(process.env.STATS47_RUN_ID ?? '') ? process.env.STATS47_RUN_ID : String(Date.now());
// 保管庫への書き込みは Mac の定期実行だけに許す (vault.mjs)
// MEASUREMENT_SOURCES: 一部の取得元だけを取り直したとき、取らなかった取得元の記録を消さない (summarize.mjs)
const env = { ...process.env, GITHUB_RUN_ID: runId, GITHUB_RUN_ATTEMPT: '1', MEASUREMENT_VAULT_WRITER: 'mac', MEASUREMENT_SOURCES: names.join(',') };
const publicDir = join(ROOT, '.local/authenticated-ci-public');
rmSync(publicDir, { recursive: true, force: true });

const node = (script, scriptArgs, timeout) => spawnSync(process.execPath, [script, ...scriptArgs],
  { cwd: ROOT, env, encoding: 'utf8', timeout, maxBuffer: 16 * 1024 * 1024 });
const lastLine = text => String(text ?? '').trim().split('\n').pop();

for (const name of names) {
  const source = SOURCES[name];
  const collectArgs = [name, '--vault'];
  if (source.transport === 'native-copy') {
    // cookie を書き出さず、専用プロファイルの一時コピーを素の Chrome で開く (確認と同じ経路。native-copy.mjs)
    collectArgs.push('--native-profile', join(MAIN_ROOT, '.local', source.profile));
  } else {
    // 取り出せなければ collect.mjs を動かさない。summarize.mjs が「結果なし」として失敗に数える。
    const boot = node('.claude/scripts/measurement/bootstrap-session.mjs', [name, '--root', MAIN_ROOT], 180000);
    if (boot.status !== 0) {
      console.log(JSON.stringify({ source: name, status: 'failed', step: 'bootstrap', exit: boot.status, message: tailLines(boot.stderr) || boot.error?.message }));
      continue;
    }
    collectArgs.push('--bootstrap', join(MAIN_ROOT, '.local/authenticated-measurement', `${name}.bootstrap`));
  }
  const collected = node('.claude/scripts/measurement/collect.mjs', collectArgs, 1800000);
  console.log(lastLine(collected.stdout) || JSON.stringify({ source: name, status: 'failed', step: 'collect', exit: collected.status, message: tailLines(collected.stderr) || collected.error?.message }));
}

const stage = (name, outcome) => recordStage({ root: MAIN_ROOT, clone: ROOT, runId, stage: name, outcome });
try { execFileSync(process.execPath, ['.claude/scripts/measurement/summarize.mjs'], { cwd: ROOT, env, stdio: 'inherit' }); }
catch (error) { stage('summarize', 'failed'); throw error; }

// 実際の取得の結果を認証の記録に残し、条件を満たした失敗印だけを消す (対話の作業フォルダの .local。fail-mark.mjs)
const latest = JSON.parse(readFileSync(join(ROOT, datasetPath('revenue.authenticated')), 'utf8'));
for (const s of latest.sources.filter(s => names.includes(s.source))) recordSourceResult(MAIN_ROOT, s, runId);
stage('summarize', 'ok');
// 収益の台帳へ書けなかったものは、取得の成功と分けて残す (summarize.mjs の salesLedger・revenueDaily)
stage('ledger', (latest.salesLedger?.status ?? 'pass') === 'pass' && (latest.revenueDaily ?? []).every(d => d.status === 'pass') ? 'ok' : 'failed');
for (const mark of releaseFailMarks(MAIN_ROOT, latest, names)) console.log(JSON.stringify({ step: 'fail-mark', ...mark }));
