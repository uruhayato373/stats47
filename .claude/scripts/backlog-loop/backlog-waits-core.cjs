'use strict';

/**
 * backlog の「承認待ちの一覧」「期日が来るカード」「流入と流出の数」を組み立てる純関数。
 * I/O と引数の解釈は backlog-waits.mjs が持つ。カードの読み方は backlog-lib.cjs (単一実装)、
 * 期日の境界は cardsDueWithin、ISO 週は metrics/lib/periods.mjs、誰も持っていない古いカードの判定は
 * docs:check の DG093 (check-docs-governance.cjs の isUntriagedStale) と同じ実装を使う。
 *
 * 正典: `.claude/rules/todo-standards.md` §3 `[待ち:X]`・§5・§7
 */

const backlogLib = require('../../../packages/ops/src/management/backlog-lib.cjs');
const { isIsoDate, isUntriagedStale } = require('../lib/check-docs-governance.cjs');
const { addDays, isoWeekOf, isoWeekRange, jstDateOf } = require('../../../packages/ops/src/metrics/periods.mjs');

/** 承認の表で「何を承認するか」として本文から抜き出す行の目印 */
const APPROVAL_LINE = /承認|停止条件|残り/;
/** 抜き出す行の数と、まとめた文字数の上限 (週次レビューで 1 枚 1 行で読める長さ) */
const APPROVAL_NOTE_LINES = 2;
const APPROVAL_NOTE_MAX_CHARS = 120;
/** 総枚数の目安の既定 (config の todo.backlogTargetCards で上書き) */
const DEFAULT_BACKLOG_TARGET_CARDS = 200;
/** 誰も持っていない古いカードの日数の既定 (config の todo.untriagedMaxAgeDays。DG093 と同じ既定) */
const DEFAULT_UNTRIAGED_MAX_AGE_DAYS = 30;
const NO_LANE = '(領域なし)';
const NO_WAIT = 'なし';

/** 文字数 (コードポイント) で切り、切ったときは末尾を … にして上限に収める */
function truncate(text, max) {
  const chars = [...text];
  return chars.length <= max ? text : `${chars.slice(0, max - 1).join('')}…`;
}

/**
 * 本文から「承認」「停止条件」「残り」を含む行を最大 2 行抜き出し、箇条書きの記号と太字を外して 1 行にまとめる。
 * 無ければ空文字。
 * @param {string} body
 */
function approvalNote(body) {
  const lines = String(body ?? '')
    .split('\n')
    .map((ln) => ln.replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim())
    .filter((ln) => ln && APPROVAL_LINE.test(ln))
    .slice(0, APPROVAL_NOTE_LINES);
  return truncate(lines.join(' / '), APPROVAL_NOTE_MAX_CHARS);
}

/** 起票日の古い順。起票日の無いカードは末尾 */
function byFiled(a, b) {
  const last = '9999-99-99';
  const fa = isIsoDate(a.filed ?? '') ? a.filed : last;
  const fb = isIsoDate(b.filed ?? '') ? b.filed : last;
  return fa.localeCompare(fb) || a.line - b.line;
}

/**
 * `[待ち:承認]` のカードの表。領域ごとにまとめ (領域名の順、領域なしは最後)、領域の中は起票の古い順。
 * @param {Array<{id:string|null,title:string,lane:string|null,waits:string[],verify:string|null,filed:string|null,body:string,line:number}>} cards parseBacklog の出力
 */
function buildApprovals(cards) {
  const rows = cards
    .filter((c) => c.waits.includes('承認'))
    .map((c) => ({
      id: c.id,
      title: c.title,
      lane: c.lane ?? NO_LANE,
      note: approvalNote(c.body),
      verify: c.verify,
      filed: c.filed,
      line: c.line,
    }));
  const laneRank = (lane) => (lane === NO_LANE ? 1 : 0);
  return rows
    .sort((a, b) => laneRank(a.lane) - laneRank(b.lane) || a.lane.localeCompare(b.lane, 'ja') || byFiled(a, b))
    .map(({ line, ...row }) => row);
}

/**
 * 期間の引数を YYYY-MM-DD の両端へ。week (YYYY-Www・月曜〜日曜) / month (YYYY-MM・1 日〜末日) / from+to のどれか 1 つ。
 * 何も無ければ today の ISO 週。
 * @param {{from?:string,to?:string,week?:string,month?:string,today:string}} input
 */
function resolveRange({ from, to, week, month, today }) {
  const given = [week ? 'week' : null, month ? 'month' : null, from || to ? 'from/to' : null].filter(Boolean);
  if (given.length > 1) throw new Error(`期間は --week / --month / --from と --to のどれか 1 つで渡す (${given.join(', ')})`);
  if (week) {
    const { monday, sunday } = isoWeekRange(week);
    return { from: monday, to: sunday, label: week };
  }
  if (month) {
    if (!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(month)) throw new Error(`--month は YYYY-MM で渡す: ${month}`);
    const first = `${month}-01`;
    const nextMonth = addDays(`${month}-28`, 4).slice(0, 7);
    return { from: first, to: addDays(`${nextMonth}-01`, -1), label: month };
  }
  if (from || to) {
    if (!from || !to) throw new Error('--from と --to は両方渡す');
    return { from, to, label: `${from}〜${to}` };
  }
  const current = isoWeekOf(today);
  const { monday, sunday } = isoWeekRange(current);
  return { from: monday, to: sunday, label: current };
}

/**
 * backlog と年間計画から、期日が期間に入るカードと、期日を過ぎて残っているカード。
 * @param {{backlogText:string, annualText:string, from:string, to:string}} input
 */
function buildDue({ backlogText, annualText, from, to }) {
  const pick = (c) => ({
    due: c.due,
    source: c.source,
    month: c.month ?? null,
    id: c.id,
    title: c.title,
    waits: c.waits,
    tier: c.tier,
  });
  const { due, overdue } = backlogLib.cardsDueWithin({ backlogText, annualText, from, to });
  return { from, to, due: due.map(pick), overdue: overdue.map(pick) };
}

/** 台帳の記録日 (JST の暦日)。completedAt が無ければ最後の試行の日 */
function closedDateOf(item) {
  const at = item.completedAt ?? item.attempts?.at(-1)?.at ?? null;
  return at ? jstDateOf(at) : null;
}

/**
 * 週ごとの起票と完了の数、いまの総枚数・待ちの理由ごとの枚数・誰も持っていない古いカードの枚数。
 *
 * - 起票: 原票と試行の起票日を ID ごとに突合する
 * - 閉じた: 実行台帳 (ledger) の完了試行の記録日。class=stale (既に済んでいたので閉じた) もここに入る
 * - 総枚数・待ち・古いカード: backlog だけを数える (年間計画は置き場が別なので総枚数の目安に入れない)
 *
 * @param {{backlogCards:any[], annualCards:any[], ledgerItems:Record<string, any>, today:string, weeks:number,
 *          target?:number, untriagedMaxAgeDays?:number}} input
 */
function buildFlow({ backlogCards, annualCards, ledgerItems, today, weeks, target, untriagedMaxAgeDays }) {
  if (!Number.isInteger(weeks) || weeks < 1) throw new Error(`weeks は 1 以上の整数: ${weeks}`);
  const targetCards = target ?? DEFAULT_BACKLOG_TARGET_CARDS;
  const maxAgeDays = untriagedMaxAgeDays ?? DEFAULT_UNTRIAGED_MAX_AGE_DAYS;
  const latestMonday = isoWeekRange(isoWeekOf(today)).monday;
  const weekIds = Array.from({ length: weeks }, (_, i) => isoWeekOf(addDays(latestMonday, -7 * (weeks - 1 - i))));
  const rows = new Map(weekIds.map((week) => [week, { week, filed: 0, closed: 0, closedStale: 0 }]));

  // 起票は ID × 起票日で一意。再試行と台帳間の移動で二重計上しない。
  const seen = new Set();
  function filed(id, date) {
    if (!isIsoDate(date ?? '') || date > today) return;
    const key = id + '@' + date;
    if (id && seen.has(key)) return;
    seen.add(key);
    const row = rows.get(isoWeekOf(date));
    if (row) row.filed += 1;
  }
  for (const card of [...backlogCards, ...annualCards]) filed(card.id, card.filed);
  const outcomes = new Map(weekIds.map(week => [week, { week, delivered: 0, cleanup: 0, other: 0 }]));
  const delivered = new Set(['impl-small','impl-large','mechanical-gate','test-fix','indicator-expansion']);
  const cleanup = new Set(['inbox-triage','misconception-close','stale']);
  for (const [id, item] of Object.entries(ledgerItems ?? {})) {
    if (!item) continue;
    const attempts = item.attempts ?? [];
    for (const a of attempts) filed(id, a.filed);
    // 過去の試行には分類がない。現在の分類を過去の別の完了に流用しない。
    const completions = attempts.filter(a => a.outcome === 'completed');
    if (!completions.length && item.status === 'completed') {
      completions.push({ at: closedDateOf(item), legacy: true });
    }
    for (const a of completions) {
      const date = a.legacy ? a.at : a.at ? jstDateOf(a.at) : null;
      const row = date && date <= today ? rows.get(isoWeekOf(date)) : null;
      if (!row) continue;
      const type = a.class ?? (a === completions.at(-1) && item.status === 'completed' ? item.class : null);
      row.closed += 1;
      if (type === 'stale') row.closedStale += 1;
      const result = outcomes.get(row.week);
      if (cleanup.has(type)) result.cleanup += 1;
      else if (delivered.has(type) && a.gate?.pass && a.gate.commands?.length) result.delivered += 1;
      else result.other += 1;
    }
  }

  const byWait = Object.fromEntries([...backlogLib.WAITS, NO_WAIT].map((w) => [w, 0]));
  for (const card of backlogCards) {
    if (card.waits.length === 0) byWait[NO_WAIT] += 1;
    for (const w of card.waits) byWait[w] = (byWait[w] ?? 0) + 1;
  }
  const untriagedStale = backlogCards.filter((c) => isUntriagedStale(c, today, maxAgeDays)).length;
  const total = backlogCards.length;
  return {
    today,
    weeks: weekIds.map((w) => rows.get(w)),
    outcomes: [...outcomes.values()],
    total,
    annualTotal: annualCards.length,
    target: targetCards,
    overTarget: total > targetCards,
    byWait,
    untriagedStale,
    untriagedMaxAgeDays: maxAgeDays,
    limits: [
      '起票は現存原票と実行台帳のID・起票日で集計。過去に削除され起票日が残らない分は不明。',
      '完了は台帳の記録日。実装等は検証成功の証拠がある実装・修正・検査・指標拡充。整理は統合・既済・誤認など。未記録の削除は除外。',
    ],
  };
}

/** 表のセル用: 改行と | を潰す */
function cell(value) {
  return String(value ?? '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
}

function code(value) {
  if (!value) return '';
  return value.includes('`') ? cell(value) : `\`${cell(value)}\``;
}

// 検索の需要、効果の見込み、確度、工数は search-growth の判定を使う。
// URL 単位で最大の1件だけを表示する。計測不足や見送りを改善機会へ変換しない。
function searchEvidence(growth, today) {
  const rows = new Map();
  if (growth?.sourceHealth?.gsc?.freshness !== 'fresh' || !growth.week) return rows;
  const { monday, sunday } = isoWeekRange(growth.week);
  if (today < monday || today > addDays(sunday, 7)) return rows;
  for (const c of growth.candidates ?? []) {
    if (!['ctr-opportunity', 'striking-distance'].includes(c.type) ||
        !['approved','pending'].includes(c.status) || c.freshness !== 'fresh' ||
        !Number.isFinite(c.score) || !c.url || !(c.scoreBreakdown?.effort > 0)) continue;
    const impressions = c.evidence?.find(e => e.source === 'gsc' && e.metric === 'impressions' &&
      e.freshness === 'fresh' && e.isFinalized)?.value;
    if (!(impressions > 0) || (rows.get(c.url)?.score ?? -1) >= c.score) continue;
    rows.set(c.url, { id: c.id, status: c.status, score: c.score, impressions,
      period: c.baselinePeriod, effort: c.scoreBreakdown.effort, impact: c.scoreBreakdown.impact });
  }
  return rows;
}

function prioritize(cards, rows, { today, focus = [], lanes = [], growth, agedDays = DEFAULT_UNTRIAGED_MAX_AGE_DAYS }) {
  const byId = new Map(cards.map(c => [c.id, c]));
  const evidence = searchEvidence(growth, today);
  for (const row of rows) {
    const c = byId.get(row.id);
    const fenced = backlogLib.fenceTracker();
    const urls = c.body.split('\n').filter(line => !fenced(line) && line.startsWith('- **検索対象** '));
    const url = urls[0]?.match(/^- \*\*検索対象\*\* (\/[^\s?#]+)$/)?.[1];
    if (urls.length && (!url || urls.length > 1)) throw new Error('検索対象は1つのパスだけ指定 ' + c.id);
    const stats = evidence.get(url);
    const lane = lanes.find(l => l.name === c.lane);
    if (lane?.stance === '凍結' && c.kind !== backlogLib.DEFECT_KIND) row.blocked.push('領域凍結');
    if (lanes.length && !lane) row.blocked.push('領域未確認');
    Object.assign(row, { filed: c.filed, kind: c.kind, lane: c.lane, executor: c.executor,
      order: lane?.order ?? 99, aged: isUntriagedStale(c, today, agedDays), focus: focus.includes(c.lane),
      url, stats, opportunity: stats?.score ?? null });
  }
  const keys = r => [Number(Boolean(r.blocked.length)), Number(r.kind !== backlogLib.DEFECT_KIND), backlogLib.TIER_ORDER[r.tier],
    Number(!r.due || r.due > today), Number(!r.focus), -(r.opportunity ?? 0),
    Number(!r.aged), r.order, r.filed ?? '9999', r.line];
  return rows.sort((a,b) => {
    const ka = keys(a), kb = keys(b);
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] < kb[i] ? -1 : 1;
    return 0;
  });
}

// 週次の候補。選択権は計画に残し、同じ着地先は一度だけ出す。
function weeklyCandidates(rows) {
  const allowed = rows.filter(r => !r.blocked.length && (r.focus || r.kind === backlogLib.DEFECT_KIND));
  const selected = [];
  for (const pool of [allowed, allowed.filter(r => r.aged), allowed.filter(r => r.opportunity > 0 && r.kind !== backlogLib.DEFECT_KIND).sort((a,b) => b.opportunity - a.opportunity), allowed]) {
    const next = pool.find(r => !selected.some(x => x.id === r.id || (r.url && r.url === x.url)));
    if (next && selected.length < 3) selected.push(next);
  }
  return selected;
}

// 自由記述の検証欄を実行しない。既存の読取専用検査を固定リスト内で1回にまとめる。
function planChecks(cards, rows) {
  const allowed = ['check-datasets', 'issues:check', 'docs:check'];
  const byId = new Map(cards.map(c => [c.id, c]));
  return allowed.map(script => ({ script, ids: rows.filter(r => !r.blocked.length &&
    byId.get(r.id)?.verify === 'npm run ' + script).map(r => r.id) })).filter(g => g.ids.length);
}

function formatHandoffs(rows, board = false) {
  const icons = Object.fromEntries(Object.entries(backlogLib.TIER).map(([icon, tier]) => [tier, icon]));
  return [
    board ? '## 全体の着手順（対話用）' : '## レビューからの引継ぎ（対話用・自動実行なし）',
    '原票で停止条件を確認し、週次計画の枠内で1件ずつ扱う。期日は初回確認の目安。',
    '',
    '| 優先 | 原票 | 期日 | 初回担当 | 規模 | 最初の作業 | 待ち・除外 |',
    '|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${icons[r.tier]} | ${code(r.id)} L${r.line} | ${r.due ?? '—'} | ${r.agent} | ${r.size} | ${cell(r.step)}${board && r.url ? " " + cell(r.url) + (r.stats ? " 表示" + r.stats.impressions + "・工数" + r.stats.effort + "・評価" + r.stats.score + "（" + r.stats.status + "）" : " 比較候補なし") : ""} | ${cell(r.blocked.join('・') || '—')} |`),
    '',
  ].join('\n');
}

function formatApprovals(rows) {
  const lines = [`## 承認待ち (${rows.length} 枚・領域ごと・起票の古い順)`, ''];
  if (rows.length === 0) return [...lines, '承認待ちのカードはありません。', ''].join('\n');
  lines.push('| ID | 題 | 領域 | 何を承認するか | 検証 | 起票 |', '|---|---|---|---|---|---|');
  for (const r of rows) {
    lines.push(`| \`${cell(r.id ?? '—')}\` | ${cell(r.title)} | ${cell(r.lane)} | ${cell(r.note)} | ${code(r.verify)} | ${cell(r.filed ?? '—')} |`);
  }
  return [...lines, ''].join('\n');
}

function dueTable(rows) {
  if (rows.length === 0) return ['該当なし。'];
  return [
    '| 期日 | 置き場 | ID | 題 | 待ち |',
    '|---|---|---|---|---|',
    ...rows.map((r) => `| ${cell(r.due)} | ${r.source} | \`${cell(r.id ?? '—')}\` | ${cell(r.title)} | ${cell(r.waits.join('・') || '—')} |`),
  ];
}

function formatDue(report, label) {
  return [
    `## 期日が ${report.from}〜${report.to}${label ? ` (${label})` : ''} のカード (${report.due.length} 枚)`,
    '',
    ...dueTable(report.due),
    '',
    `## 期日を過ぎて残っているカード (${report.overdue.length} 枚・期日が ${report.from} より前)`,
    '',
    ...dueTable(report.overdue),
    '',
  ].join('\n');
}

function formatFlow(flow) {
  const waits = Object.entries(flow.byWait).map(([w, n]) => `${w} ${n}`).join(' / ');
  return [
    `## backlog の流入と流出 (直近 ${flow.weeks.length} 週・${flow.today} 時点)`,
    '',
    '| 週 | 起票 | 閉じた | 実装等 | 整理 | その他・証拠不足 |',
    '|---|---:|---:|---:|---:|---:|',
    ...flow.weeks.map((w, i) => `| ${w.week} | ${w.filed} | ${w.closed} | ${flow.outcomes[i].delivered} | ${flow.outcomes[i].cleanup} | ${flow.outcomes[i].other} |`),
    '',
    '| 項目 | 値 |',
    '|---|---|',
    `| backlog の総枚数 | ${flow.total} / 目安 ${flow.target}${flow.overTarget ? ` (${flow.total - flow.target} 枚超過)` : ''} |`,
    `| 年間計画の枚数 | ${flow.annualTotal} |`,
    `| 待ちの理由ごと (backlog) | ${waits} |`,
    `| 起票から ${flow.untriagedMaxAgeDays} 日超の対話未着手（担当工程ありを含む、DG093） | ${flow.untriagedStale} |`,
    '',
    ...flow.limits.map((l) => `注: ${l}`),
    '',
  ].join('\n');
}

module.exports = {
  APPROVAL_NOTE_MAX_CHARS,
  DEFAULT_BACKLOG_TARGET_CARDS,
  approvalNote,
  buildApprovals,
  resolveRange,
  buildDue,
  buildFlow,
  formatHandoffs,
  prioritize,
  planChecks,
  weeklyCandidates,
  searchEvidence,
  formatApprovals,
  formatDue,
  formatFlow,
};
