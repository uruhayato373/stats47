#!/usr/bin/env node
/**
 * backlog の「承認待ちの一覧」「期日が来るカード」「流入と流出の数」を出す CLI。読むだけで、ファイルを書かない。
 *
 * 使い方 (npm run backlog:waits -- <サブコマンド> ...):
 *   status [--json]  いま判断すること・優先段 🔴 の不具合・進行中・KPI・起票元ごとの行き先 (管理画面 /plan/status と同じ値)
 *   board [--weekly] [--aged] [--ready] [--limit N] 全体の優先順位・担当・最初の工程
 *   checks [--run] 事前に定めた共通の読取検査を一度ずつ実行
 *   next [--limit N] [--json]  対話で着手できる上位 N 件（既定1件）
 *   handoff [--json]  レビューからの対話用の引継ぎを原票の優先順に表示
 *   approvals [--json]
 *       [待ち:承認] のカードを領域ごと・起票の古い順に 1 枚 1 行で出す (週次レビューでオーナーに見せる表)
 *   due [--from YYYY-MM-DD --to YYYY-MM-DD | --week YYYY-Www | --month YYYY-MM] [--json]
 *       backlog と年間計画から、期日が期間に入るカードと期日を過ぎて残っているカード。期間の指定が無ければ今週 (JST)
 *   flow [--weeks 8] [--today YYYY-MM-DD] [--json]
 *       週ごとの起票と完了の数、いまの総枚数・待ちの理由ごとの枚数・誰も持っていない古いカードの枚数
 *
 * 純関数は backlog-waits-core.cjs。ここは引数の解釈とファイルの読み込みと出力だけを持つ。
 * 正典: `.claude/rules/todo-standards.md` §3・§5・§7
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

import { datasetDir } from '../../../config/datasets.mjs';
import { addDays, isoWeekOf, jstDateOf } from '../../../packages/ops/src/metrics/periods.mjs';

const require = createRequire(import.meta.url);
const { parseAnnual, parseBacklog, reviewHandoffs } = require('../../../packages/ops/src/management/backlog-lib.cjs');
const { parseFocusLanes, readLanes } = require('../../../packages/ops/src/management/strategy-lanes.cjs');
const { quarantinedIds } = require('./ledger-core.cjs');
const { buildFlow, readStatus } = require('../../../packages/ops/src/management/backlog-kpi.cjs');
const { newCardsByWeek, readHistory } = require('../../../packages/ops/src/management/backlog-balance.cjs');
const core = require('./backlog-waits-core.cjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const CONFIG_PATH = '.claude/config/docs-governance.json';
const LEDGER_PATH = '.claude/state/backlog-loop/ledger.json';

const USAGE = `使い方: node .claude/scripts/backlog-loop/backlog-waits.mjs <status|checks|next|board|handoff|approvals|due|flow> [オプション]
  status [--json]  いま判断すること (最大 5 件)・優先段 🔴 の不具合・進行中・運用の KPI・起票元ごとの行き先
  checks [--run] [--weekly]  固定の読取検査以外は実行しない
  next [--limit N] [--json]  対話で着手できる最優先の原票
  board [--weekly] [--aged] [--ready] [--limit N] [--json]
  handoff [--json]
  approvals [--json]
  due [--from YYYY-MM-DD --to YYYY-MM-DD | --week YYYY-Www | --month YYYY-MM] [--json]   (指定なしは今週)
  flow [--weeks 8] [--today YYYY-MM-DD] [--json]`;

function readText(rel) {
  const abs = path.join(ROOT, rel);
  return fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      json: { type: 'boolean', default: false },
      weekly: { type: 'boolean' }, run: { type: 'boolean' },
      aged: { type: 'boolean' }, ready: { type: 'boolean' }, limit: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
      from: { type: 'string' },
      to: { type: 'string' },
      week: { type: 'string' },
      month: { type: 'string' },
      weeks: { type: 'string', default: '8' },
      today: { type: 'string' },
    },
  });
  const [command] = positionals;
  if (values.help || !command) {
    console.log(USAGE);
    return values.help ? 0 : 2;
  }

  const config = JSON.parse(readText(CONFIG_PATH) || '{}');
  const todo = config.todo ?? {};
  const backlogFile = (todo.files ?? []).find((f) => f.endsWith('backlog.md')) ?? '.claude/todo/backlog.md';
  const annualFile = todo.annual?.file ?? '.claude/todo/annual.md';
  const backlogText = readText(backlogFile);
  const annualText = readText(annualFile);
  const today = values.today ?? jstDateOf();
  const print = (data, markdown) => console.log(values.json ? JSON.stringify(data, null, 2) : markdown);

  const next = command === 'next';
  if (next && (values.weekly || values.aged || values.run || positionals.length !== 1))
    throw new Error('next は優先順の表示専用です。週次・長期分の抽出は board を使ってください');
  if (['handoff', 'board', 'checks', 'next'].includes(command)) {
    const ledger = JSON.parse(readText(LEDGER_PATH));
    const policy = JSON.parse(readText('.claude/config/backlog-routing-policy.json'));
    const agents = fs.readdirSync(path.join(ROOT, '.claude/agents'))
      .filter((name) => name.endsWith('.md') && name !== 'README.md').map((name) => name.slice(0, -3));
    const cards = parseBacklog(backlogText);
    const rows = reviewHandoffs(cards, { all: command !== 'handoff',
      agents: new Set(agents), ledgerItems: ledger.items,
      quarantined: quarantinedIds(ledger, policy.limits?.quarantineThreshold),
    });
    if (command !== 'handoff') {
      const growth = command === 'board' || next
        ? JSON.parse(readText(path.join(datasetDir('search-growth.state'), 'candidates.json')) || '{}') : {};
      const week = growth.week ?? null;
      const focus = parseFocusLanes(readText('.claude/todo/monthly.md')) ?? [];
      const { lanes } = readLanes(ROOT);
      if (!lanes.length) throw new Error("領域の台帳を確認");
      const sessions = command === 'checks' ? [] : JSON.parse(
        execFileSync(process.execPath, ['.claude/hooks/session-guard.js', '--status'], { cwd: ROOT, encoding: 'utf8' })
      );
      const sorted = core.prioritize(cards, rows, { today, focus, lanes, growth, sessions });
      if (command === 'checks') {
        if (values.run && (!process.env.npm_execpath || values.json)) throw new Error('実行は npm run backlog:waits -- checks --run を使う');
        const checks = core.planChecks(cards, sorted);
        for (const group of checks) {
          if (!values.run) continue;
          // 週次の呼び出し元は docs の3検査をより厳しいオプションで別途行う。
          if (values.weekly && group.script === 'docs:check') {
            group.external = true;
            continue;
          }
          const child = spawnSync(process.execPath, [process.env.npm_execpath, 'run', group.script], {
            cwd: ROOT, stdio: 'inherit', timeout: 120000,
          });
          group.ok = child.status === 0;
        }
        print(checks, checks.map(g => [g.script, g.external ? '週次の文書検査を参照' : g.ok == null ? '予定' : g.ok ? 'PASS' : 'FAIL', g.ids.join(', ')].join(' ')).join('\n'));
        return checks.some(g => g.ok === false) ? 1 : 0;
      }
      const ready = sorted.filter(r => !r.blocked.length);
      const pool = next || values.ready ? ready : sorted;
      const candidates = values.aged ? pool.filter(r => r.aged) : pool;
      const filtered = values.weekly ? core.weeklyCandidates(candidates) : candidates;
      const limit = Number(values.limit ?? (next ? 1 : Math.max(1, rows.length)));
      if (!Number.isInteger(limit) || limit < 1) throw new Error('limit は正の整数');
      const shown = filtered.slice(0, limit);
      const missing = sorted.filter(r => r.blocked.includes('未分類')).map(r => r.id);
      const aged = sorted.filter(r => r.aged);
      const agedMissing = aged.filter(r => missing.includes(r.id)).length;
      const counts = { total: rows.length, ready: ready.length, aged: aged.length, agedMissing };
      if (next) {
        print({ today, file: backlogFile, ...counts, missing, rows: shown },
          core.formatNext(shown, counts, today, backlogFile));
        return 0;
      }
      print({ week, ...counts, missing, count: filtered.length, rows: shown },
        `対象 ${filtered.length}/${rows.length}、対話候補 ${ready.length}、未分類 ${missing.length}、30日超 ${aged.length}（担当工程なし ${agedMissing}）、検索候補の作成週 ${week ?? 'なし'}\n` +
        (missing.length ? '要分類 ' + missing.join(', ') + '\n' : '') + core.formatHandoffs(shown, true));
    } else print({ rows }, core.formatHandoffs(rows));
    return 0;
  }
  if (command === 'approvals') {
    const rows = core.buildApprovals(parseBacklog(backlogText));
    print({ count: rows.length, rows }, core.formatApprovals(rows));
    return 0;
  }
  if (command === 'status') {
    const status = readStatus(ROOT, today);
    print(status, core.formatStatus(status));
    return 0;
  }
  if (command === 'due') {
    const range = core.resolveRange({ ...values, today });
    const report = core.buildDue({ backlogText, annualText, from: range.from, to: range.to });
    print({ label: range.label, ...report }, core.formatDue(report, range.label));
    return 0;
  }
  if (command === 'flow') {
    const weeks = Number(values.weeks);
    const ledgerText = readText(LEDGER_PATH);
    const history = readHistory(ROOT, addDays(today, -7 * (weeks + 1)));
    const flow = buildFlow({
      backlogCards: parseBacklog(backlogText),
      annualCards: parseAnnual(annualText),
      ledgerItems: ledgerText ? JSON.parse(ledgerText).items ?? {} : {},
      today,
      weeks,
      newCards: history && newCardsByWeek(history, isoWeekOf),
    });
    print(flow, core.formatFlow(flow));
    return 0;
  }
  console.error(`未知のサブコマンド: ${command}\n${USAGE}`);
  return 2;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
