#!/usr/bin/env node
/**
 * 1 件分の処理結果を ledger へ記録する CLI。モデルは**必ずこれを経由**して記録する
 * (ledger を直接編集させない — 直接編集を許すと gate 証拠を捏造できてしまう)。
 *
 *   node .claude/scripts/backlog-loop/record-backlog-outcome.mjs \
 *     --id PERF-LOCAL-NAV-01 --class impl-small --outcome completed \
 *     --model sonnet --gate-commands "npm run type-check,npm test" --gate-pass \
 *     --evidence "..." [--run-id 123] [--turns 42] [--cost-usd 0.51]
 *
 * 文章に引用符やバッククォートが入るときは、`--input <json>` で渡す (キーは上のフラグ名、`--` なし)。
 * シェルの展開に見える文字を含むコマンドは、CI の許可に一致せず拒否されることがある。
 *
 * `--gate-pass` は **実際に実行したコマンドを --gate-commands に列挙した場合のみ**付ける。
 * 何も実行していないのに付けるのは進捗の捏造であり、evidence-based-judgment.md の
 * 「捏造進捗は最悪の失敗」に該当する。verify はこの記録と行削除を突合するだけなので、
 * ここで嘘をつくと run 全体が赤くなる。
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { parseAnnual, parseBacklog } = require('../../../packages/ops/src/management/backlog-lib.cjs');
const { withFileLock, writeFileAtomic } = require('../../../packages/ops/src/management/file-lock.cjs');
const { emptyLedger, normalizeLedger, recordAttempt, serializeLedger, OUTCOMES } = require('./ledger-core.cjs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
// テストは一時ファイルを台帳として渡す (実物の台帳に試し書きをしないため)
const LEDGER_PATH = process.env.BACKLOG_LEDGER_PATH ?? path.join(ROOT, '.claude/state/backlog-loop/ledger.json');
const POLICY_PATH = path.join(ROOT, '.claude/config/backlog-routing-policy.json');

const inputIndex = process.argv.indexOf('--input');
/** @type {Record<string, unknown>} */
const input = inputIndex === -1 ? {} : JSON.parse(fs.readFileSync(process.argv[inputIndex + 1], 'utf8'));

function getArg(flag, fallback = null) {
  const given = input[flag.slice(2)];
  if (given !== undefined && given !== null) return Array.isArray(given) ? given.join(',') : String(given);
  const i = process.argv.indexOf(flag);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : fallback;
}
const hasFlag = (flag) => input[flag.slice(2)] === true || process.argv.includes(flag);

export function main() {
  const id = getArg('--id');
  const className = getArg('--class');
  const outcome = getArg('--outcome');

  if (!id || !className || !outcome) {
    console.error('❌ --id / --class / --outcome は必須');
    process.exit(1);
  }
  if (!OUTCOMES.has(outcome)) {
    console.error(`❌ --outcome は ${[...OUTCOMES].join('|')} のいずれか (受領: ${outcome})`);
    process.exit(1);
  }

  const gateCommands = (getArg('--gate-commands', '') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const gatePass = hasFlag('--gate-pass');

  // ★completed を名乗るなら gate 証拠を要求する。ここで弾かないと verify まで嘘が進む
  if (outcome === 'completed' && (!gatePass || gateCommands.length === 0)) {
    console.error('❌ outcome=completed には --gate-commands と --gate-pass の両方が要る');
    console.error('   実行していないコマンドを書かないこと (verify が行削除と突合して落とす)');
    process.exit(1);
  }
  if (gatePass && gateCommands.length === 0) {
    console.error('❌ --gate-pass を付けるなら --gate-commands に実行したコマンドを列挙する');
    process.exit(1);
  }

  const policy = JSON.parse(fs.readFileSync(POLICY_PATH, 'utf8'));
  // class は学習 (class×model の成功率) の集計キーなので、割当表に無い名前を台帳へ入れない
  const knownClasses = Object.keys(policy.classes ?? {});
  if (!knownClasses.includes(className)) {
    console.error(`❌ --class は ${knownClasses.join('|')} のいずれか (受領: ${className})`);
    process.exit(1);
  }

  // 並行して呼ぶと後から書いた側が先の記録を消す (2026-10-26 以降に消えたカード 134 枚のうち 105 枚に記録が無かった原因の 1 つ)
  return withFileLock(LEDGER_PATH, () => recordLocked({ id, className, outcome, gateCommands, gatePass, policy }));
}

function recordLocked({ id, className, outcome, gateCommands, gatePass, policy }) {
  const raw = fs.existsSync(LEDGER_PATH) ? JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8')) : emptyLedger();
  const { ledger, recovered } = normalizeLedger(raw);
  if (recovered && fs.existsSync(LEDGER_PATH)) {
    console.error('⚠️  ledger を読めなかったので空から再構築した');
  }

  const num = (flag) => {
    const v = Number.parseFloat(getArg(flag, ''));
    return Number.isFinite(v) ? v : undefined;
  };

  // 行の削除後も同じ起票を集計できるよう、記録時の原票から日付を取る。
  const readTodo = (name, parse) => {
    const file = path.join(ROOT, '.claude/todo', name);
    return fs.existsSync(file) ? parse(fs.readFileSync(file, 'utf8')) : [];
  };
  const card = process.env.BACKLOG_LEDGER_PATH
    ? null
    : [...readTodo('backlog.md', parseBacklog), ...readTodo('annual.md', parseAnnual)].find((c) => c.id === id);
  const { ledger: next, item, quarantined } = recordAttempt(
    ledger,
    {
      id,
      class: className,
      filed: card?.filed,
      outcome,
      at: new Date().toISOString(),
      model: getArg('--model'),
      effort: getArg('--effort'),
      runId: getArg('--run-id') ?? process.env.GITHUB_RUN_ID, // 無人の実行の実績 (/plan/status) はこの番号で数える
      turns: num('--turns'),
      costUsd: num('--cost-usd'),
      gate: gateCommands.length > 0 ? { commands: gateCommands, pass: gatePass } : null,
      evidence: getArg('--evidence'),
      failReason: getArg('--fail-reason'),
      followUps: (getArg('--follow-ups', '') ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sourceFile: getArg('--source-file'),
      title: getArg('--title'),
    },
    policy.limits?.quarantineThreshold,
  );

  writeFileAtomic(LEDGER_PATH, serializeLedger(next));

  console.log(`[ledger] ${id} → ${outcome} (status=${item.status}, attempts=${item.attempts.length})`);
  if (quarantined) {
    console.log(
      `[ledger] ⚠️ ${id} を quarantine (${item.quarantine.failCount} 回連続失敗)。次回以降 queue から外れる`,
    );
  }
  return { item, quarantined };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
