#!/usr/bin/env node
/**
 * morning-summary.mjs — 朝の要約 (読むだけ)。日次タスク (daily-task.mjs) の 09:00 の枠が呼ぶ。
 *
 *   - 直近 24 時間に失敗した GitHub Actions の run     (`gh run list --status failure`)
 *   - 開いているアラート Issue                        (`gh issue list`。ラベルが auto-generated か *-alert)
 *   - 期日が今日以前のカード                          (.claude/todo/backlog.md と annual.md の `[期日:]`)
 *   - `[待ち:承認]` のカードの枚数                    (同じ 2 ファイル)
 *
 * 外へ書かない: gh は list の 2 つだけを呼ぶ。Issue の作成・更新・コメント、workflow の起動、git の push をしない。AI も呼ばない。
 * 4 つは別々に読み、1 つが読めなくても残りを出す。読めなかったものは errors に残し、終了コードを 1 にする。
 *
 * Usage: morning-summary.mjs [--json] [--root PATH]
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { TODO_DIR, ANNUAL_FILE, cardsDueWithin, parseBacklog, parseAnnual } = require('../management/backlog-lib.cjs');

const DAY_MS = 86400000;
/** 記録と表示に残す件数の上限 (件数そのものは count に全部を数える) */
const ITEM_LIMIT = 20;
const GH_TIMEOUT_MS = 60000;

/** 現地時刻 (Mac は日本時間) の YYYY-MM-DD */
export function localDate(now) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** gh の引数。読むだけの 2 つ (テストがこの 2 つ以外を呼ばないことを固定する) */
export function ghQueries(now) {
  const since = new Date(now.getTime() - DAY_MS).toISOString();
  return {
    failedRuns: ['run', 'list', '--status', 'failure', '--created', `>=${since}`, '--limit', '100', '--json', 'databaseId,workflowName,createdAt,headBranch,event,url'],
    alertIssues: ['issue', 'list', '--state', 'open', '--limit', '200', '--json', 'number,title,labels,url'],
  };
}

/** 直近 24 時間の失敗 (gh の絞り込みに加えて、ここでも時刻で絞る) */
export function failedRunsLast24h(runs, now) {
  const since = now.getTime() - DAY_MS;
  return runs.filter((r) => Date.parse(r.createdAt) >= since)
    .map((r) => ({ workflow: r.workflowName, branch: r.headBranch, event: r.event, createdAt: r.createdAt, url: r.url }));
}

/** 失敗した run をワークフロー名ごとにまとめる (件数の多い順。同じ原因の繰り返しを 1 行にするため) */
export function groupByWorkflow(runs) {
  const groups = new Map();
  for (const r of runs) {
    const g = groups.get(r.workflow) ?? { workflow: r.workflow, count: 0, latestUrl: r.url, latestAt: r.createdAt };
    g.count += 1;
    if (Date.parse(r.createdAt) > Date.parse(g.latestAt)) Object.assign(g, { latestUrl: r.url, latestAt: r.createdAt });
    groups.set(r.workflow, g);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.workflow.localeCompare(b.workflow));
}

/** 機械が立てたアラートの Issue (ラベルが auto-generated か、-alert で終わる) */
export function alertIssues(issues) {
  const isAlert = (name) => name === 'auto-generated' || name.endsWith('-alert');
  return issues.filter((issue) => (issue.labels ?? []).some((l) => isAlert(String(l.name))))
    .map((issue) => ({ number: issue.number, title: issue.title, labels: issue.labels.map((l) => l.name).filter((n) => n !== 'auto-generated'), url: issue.url }));
}

/** 期日が今日以前のカードと、承認待ちの枚数 (backlog と年間計画) */
export function todoSummary({ backlogText = '', annualText = '', today }) {
  const { due, overdue } = cardsDueWithin({ backlogText, annualText, from: today, to: today });
  const dueCards = [...overdue, ...due].map((c) => ({ id: c.id ?? null, title: c.title, due: c.due, source: c.source }));
  const waitingApproval = [...parseBacklog(backlogText), ...parseAnnual(annualText)].filter((c) => (c.waits ?? []).includes('承認')).length;
  return { dueCards, waitingApproval };
}

const firstLine = (error) => String(error?.stderr || error?.message || error).trim().split('\n')[0].slice(0, 160);
const listed = (items) => ({ count: items.length, items: items.slice(0, ITEM_LIMIT) });

/**
 * @param {{ root: string, now?: Date, exec?: Function }} options  exec はテスト用 (gh の代わり)
 */
export function morningSummary({ root, now = new Date(), exec = execFileSync }) {
  const errors = [];
  const gh = (name, args) => {
    try {
      return JSON.parse(String(exec('gh', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: GH_TIMEOUT_MS })));
    } catch (error) {
      errors.push(`${name}: ${firstLine(error)}`);
      return null;
    }
  };
  const queries = ghQueries(now);
  const runs = gh('gh run list', queries.failedRuns);
  const issues = gh('gh issue list', queries.alertIssues);
  let todo = null;
  try {
    const read = (file) => { try { return readFileSync(join(root, TODO_DIR, file), 'utf8'); } catch (error) { if (error.code === 'ENOENT') return ''; throw error; } };
    todo = todoSummary({ backlogText: read('backlog.md'), annualText: read(ANNUAL_FILE), today: localDate(now) });
  } catch (error) {
    errors.push(`${TODO_DIR}: ${firstLine(error)}`);
  }
  return {
    generatedAt: now.toISOString(),
    failedRuns: runs ? (() => { const failed = failedRunsLast24h(runs, now); return { ...listed(failed), workflows: groupByWorkflow(failed) }; })() : null,
    alertIssues: issues ? listed(alertIssues(issues)) : null,
    dueCards: todo ? listed(todo.dueCards) : null,
    waitingApproval: todo ? todo.waitingApproval : null,
    errors,
  };
}

const WORKFLOW_LIMIT = 3;
/** 通知用の内訳「・名前 ×件数」(古い要約で workflows が無ければ空) */
function workflowBreakdown(workflows) {
  if (!workflows?.length) return '';
  const shown = workflows.slice(0, WORKFLOW_LIMIT).map((w) => `${w.workflow} ×${w.count}`);
  const rest = workflows.length - shown.length;
  return `・${shown.join('、')}${rest > 0 ? `、ほか ${rest} 種` : ''}`;
}

/** 通知・表示に出す「見るべきもの」の行 (0 件のものは出さない) */
export function summaryAttention(summary) {
  if (!summary) return [];
  return [
    summary.failedRuns?.count ? `CI の失敗 ${summary.failedRuns.count} 件 (24 時間${workflowBreakdown(summary.failedRuns.workflows)})` : null,
    summary.alertIssues?.count ? `アラート Issue ${summary.alertIssues.count} 件` : null,
    summary.dueCards?.count ? `期日が来たカード ${summary.dueCards.count} 枚` : null,
    ...(summary.errors ?? []).map((e) => `要約を読めなかった (${e})`),
  ].filter(Boolean);
}

export function formatSummary(summary) {
  const section = (title, part, line) => [
    `${title}: ${part ? `${part.count} 件` : '読めなかった'}`,
    ...(part?.items ?? []).map((item) => `  - ${line(item)}`),
    ...(part && (part.hidden ?? part.count - part.items.length) > 0 ? [`  … ほか ${part.hidden ?? part.count - part.items.length} 件`] : []),
  ];
  const failedRuns = summary.failedRuns?.workflows
    ? { count: summary.failedRuns.count, items: summary.failedRuns.workflows, hidden: 0 }
    : summary.failedRuns;
  const runLine = (r) => (r.latestUrl ? `${r.workflow} ×${r.count} (最新 ${r.latestUrl})` : `${r.workflow} (${r.branch}・${r.event}) ${r.url}`);
  return [
    ...section('直近 24 時間に失敗した GitHub Actions', failedRuns, runLine),
    ...section('開いているアラート Issue', summary.alertIssues, (i) => `#${i.number} ${i.title} [${i.labels.join(', ')}]`),
    ...section('期日が今日以前のカード', summary.dueCards, (c) => `${c.due} ${c.id ? `[${c.id}] ` : ''}${c.title} (${c.source})`),
    `承認待ち ([待ち:承認]): ${summary.waitingApproval ?? '読めなかった'} 枚`,
    ...(summary.errors.length ? ['読めなかったもの:', ...summary.errors.map((e) => `  - ${e}`)] : []),
  ].join('\n');
}

if (process.argv[1] && process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const option = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
  const known = new Set(['--json', '--root']);
  const unknown = args.filter((a, i) => a.startsWith('--') ? !known.has(a) : args[i - 1] !== '--root');
  if (args.includes('--help') || unknown.length) {
    console.log('Usage: morning-summary.mjs [--json] [--root PATH]');
    process.exit(args.includes('--help') ? 0 : 2);
  }
  const root = resolve(option('--root') ?? fileURLToPath(new URL('../../../../', import.meta.url)));
  const summary = morningSummary({ root });
  console.log(args.includes('--json') ? JSON.stringify(summary) : formatSummary(summary));
  process.exit(summary.errors.length ? 1 : 0);
}
