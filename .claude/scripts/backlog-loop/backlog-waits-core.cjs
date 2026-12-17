'use strict';

/**
 * backlog の「承認待ちの一覧」「期日が来るカード」「流入と流出の数」を組み立てる純関数。
 * I/O と引数の解釈は backlog-waits.mjs が持つ。カードの読み方は backlog-lib.cjs (単一実装)、
 * 期日の境界は cardsDueWithin、ISO 週は metrics/periods.mjs、流入と流出・誰も持っていない古いカードの判定は
 * packages/ops/src/management/backlog-kpi.cjs (docs:check の DG093・管理画面と同じ実装) を使う。
 *
 * 正典: `.claude/rules/todo-standards.md` §3 `[待ち:X]`・§5・§7
 */

const backlogLib = require('../../../packages/ops/src/management/backlog-lib.cjs');
const { DEFAULT_UNTRIAGED_MAX_AGE_DAYS, formatKpiValue, isIsoDate, isUntriagedStale } = require('../../../packages/ops/src/management/backlog-kpi.cjs');
const { addDays, isoWeekOf, isoWeekRange } = require('../../../packages/ops/src/metrics/periods.mjs');

/** 承認の表で「何を承認するか」として本文から抜き出す行の目印 */
const APPROVAL_LINE = /承認|停止条件|残り/;
/** 抜き出す行の数と、まとめた文字数の上限 (週次レビューで 1 枚 1 行で読める長さ) */
const APPROVAL_NOTE_LINES = 2;
const APPROVAL_NOTE_MAX_CHARS = 120;
const NO_LANE = '(領域なし)';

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

function prioritize(cards, rows, { today, focus = [], lanes = [], growth, sessions = [], agedDays = DEFAULT_UNTRIAGED_MAX_AGE_DAYS }) {
  const byId = new Map(cards.map(c => [c.id, c]));
  const evidence = searchEvidence(growth, today);
  // 稼働中の同一IDだけを除外する。終了済みセッションの内容・時刻は選定に使わない。
  const active = new Set(sessions.filter(s => s.active && s.task).map(s => s.task));
  for (const row of rows) {
    const c = byId.get(row.id);
    if (active.has(row.id)) row.blocked.push('他で作業中');
    if (!backlogLib.KINDS.includes(c.kind) && !row.blocked.includes('未分類')) row.blocked.push('未分類');
    const fenced = backlogLib.fenceTracker();
    const urls = c.body.split('\n').filter(line => !fenced(line) && line.startsWith('- **検索対象** '));
    const url = urls[0]?.match(/^- \*\*検索対象\*\* (\/[^\s?#]+)$/)?.[1];
    if (urls.length && (!url || urls.length > 1)) throw new Error('検索対象は1つのパスだけ指定 ' + c.id);
    const stats = evidence.get(url);
    const lane = lanes.find(l => l.name === c.lane);
    if (lane?.stance === '凍結' && c.kind !== backlogLib.DEFECT_KIND) row.blocked.push('領域凍結');
    if (lanes.length && !lane) row.blocked.push('領域未確認');
    Object.assign(row, { title: c.title, filed: c.filed, kind: c.kind, lane: c.lane, executor: c.executor,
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

// 週次計画の枠取りをせず、全体の着手順をそのまま使う。
function formatNext(rows, { ready, total }, today, file) {
  const lines = [`${today}　着手候補 ${ready} / 全${total}件（対話用）`];
  if (!rows.length) return lines[0] + '\n着手できる原票はありません。待ち・未分類と進行状況を確認してください。';
  for (const r of rows) {
    const reasons = [r.kind, r.tier === 'high' ? '高' : '中', r.lane,
      r.due && `期日 ${r.due}${r.due <= today ? '（到来）' : ''}`,
      r.focus && '今月の重点', r.stats && `検索評価 ${r.stats.score}`, r.aged && '30日超'];
    lines.push(`[${r.id}] ${r.title}（${reasons.filter(Boolean).join('・')}）`,
      `${file}:${r.line}　${r.agent} [${r.size}] ${r.step}`);
  }
  return [...lines, '着手前に原票の依存・停止条件を確認。完了または待ちへの変更後に再選定。'].join('\n');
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
    '| 週 | 起票 | 閉じた | 実装等 | 整理 | 統合 | 見送り | その他・証拠不足 |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...flow.weeks.map((w, i) => `| ${w.week} | ${w.filed} | ${w.closed} | ${flow.outcomes[i].delivered} | ${flow.outcomes[i].cleanup} | ${flow.outcomes[i].merged} | ${flow.outcomes[i].dropped} | ${flow.outcomes[i].other} |`),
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

/** 期間ごとの枚数の収支。合わない期間は数を出さず、合わないことだけを示す */
function formatBalances(balances) {
  if (!balances.length) return '## 枚数の収支\n\n未測定 (git の履歴が足りない。浅い clone では数えられない)\n';
  const day = (n) => (n === null ? '—' : Number.isInteger(n) ? String(n) : n.toFixed(1));
  return [
    '## 枚数の収支 (git の履歴を ID で追ったもの)', '',
    '| 期間 | 期首 | 新規 | 年間計画から | 再び開いた | 実装完了 | 整理 | 統合 | 見送り | 年間計画へ | 証拠不足 | 記録なし | 期末 | 新規÷実装 | 完了までの日数 平均/中央/9割 |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|',
    ...balances.map((b) => (b.reconciled
      ? `| ${b.days} 日 | ${b.opening} | ${b.entered.new} | ${b.entered.fromAnnual} | ${b.entered.reopened} | ${b.out.delivered} | ${b.out.cleanup} | ${b.out.merged} | ${b.out.dropped} | ${b.out.annual} | ${b.out.other} | ${b.out.unrecorded} | ${b.closing} | ${b.newPerDelivered === null ? '—' : b.newPerDelivered.toFixed(2)} | ${day(b.lead.mean)}/${day(b.lead.median)}/${day(b.lead.p90)} |`
      : `| ${b.days} 日 | 収支が合わないので出さない${' |'.repeat(13)}`)),
    '', 'コミット済みの履歴で数える。「記録なし」は実行台帳に閉じ方が無い削除で、実装完了には数えない。', '',
  ].join('\n');
}

const KPI_MARK = { true: '達成', false: '未達', null: '—' };

function formatStatus(s) {
  const list = (rows) => (rows.length ? rows.map((r) => `- \`${r.id}\` ${r.title}${r.due ? ` (期日 ${r.due})` : ''}`) : ['- なし']);
  const { now } = s;
  return [
    `## いま判断すること (${now.decisions.shown.length} / ${now.decisions.total} 件)`, '', ...list(now.decisions.shown), '',
    `## 優先段 🔴 の不具合 (${now.critical.length} 件)`, '', ...list(now.critical), '',
    `## 進行中 (${now.wip.length} / 上限 ${s.limits.wip})`, '', ...list(now.wip), '',
    formatBalances(s.balances),
    `## 無人の処理 (${s.automation.since} 以降)`, '', `${s.automation.runs ? `実行 ${s.automation.runs} 回・扱った ${s.automation.handled} 枚・閉じた ${s.automation.closed} 枚` : '実績は未測定 (実行の番号が付いた記録がまだ無い)'} / いま選べる ${s.automation.ready.length} 枚・対象外 ${s.automation.blocked.length} 枚`, '',
    ...s.automation.blocked.map((c) => `- \`${c.id}\` ${c.reason}`), '',
    `Slack: ${s.slack.lastSentAt ? `最後に送れたのは ${s.slack.lastSentAt.slice(0, 10)}` : '送れた記録が無い'}`, '',
    `自動で進められる ${now.automatic.length} / オーナーの操作待ち ${now.ownerActions.length} / 効果の判定待ち ${now.measuring.effects} / 結果の確認待ち ${now.measuring.checks} / 期限超過 ${now.overdue.length + now.overdueEffects.length} / 長期滞留 ${now.aged.length}`,
    '', '## 運用の KPI', '', '| 指標 | 値 | 目標 | 判定 | 内訳 |', '|---|---:|---|---|---|',
    ...s.kpis.map((k) => `| ${k.label} | ${formatKpiValue(k)} | ${k.goal ?? '—'} | ${KPI_MARK[k.ok]} | ${cell(k.note)} |`),
    '', '## 起票元ごとの行き先 (実行台帳に記録がある分)', '', '検出と処置待ちは指摘の数、ほかはカードの枚数。', '', '| 起票元 | 検出 | 処置待ち | 開いている | 実装完了 | 整理 | 統合 | 見送り | 完了率 |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...s.sources.map((r) => `| ${r.source} | ${r.detected ?? '未測定'} | ${r.waiting ?? '未測定'} | ${r.open} | ${r.delivered} | ${r.cleanup} | ${r.merged} | ${r.dropped} | ${r.deliveredRate === null ? '—' : `${Math.round(r.deliveredRate * 100)}%`} |`), '',
  ].join('\n');
}

module.exports = {
  formatBalances,
  formatStatus,
  APPROVAL_NOTE_MAX_CHARS,
  approvalNote,
  buildApprovals,
  resolveRange,
  buildDue,
  formatHandoffs,
  formatNext,
  prioritize,
  planChecks,
  weeklyCandidates,
  searchEvidence,
  formatApprovals,
  formatDue,
  formatFlow,
};
