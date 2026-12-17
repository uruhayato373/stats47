'use strict';

/**
 * バックログの流入と流出・運用の KPI・いま見るものを組み立てる純関数。
 * 文書検査 (DG093・DG095)・`npm run backlog:waits`・管理画面 /plan/status・週次の通知が同じ数を使う。
 *
 * 実装して終えた数と、整理 (既済・誤認)・統合・見送りで閉じた数は混ぜない。カードを消すだけで良く見えるのを防ぐ。
 * 記録から復元できない値は 0 や推測で埋めず、value: null と理由を返す (画面では「未測定」)。
 */

const fs = require('node:fs');
const path = require('node:path');

const backlogLib = require('./backlog-lib.cjs');
const { parseImprovementRows, parseMustRatio, readReviews } = require('./strategy-lanes.cjs');
const { datasetDir, datasetPath } = require('../../../../config/datasets.mjs');
const { buildBalance, newCardsByWeek, readHistory } = require('./backlog-balance.cjs');
const { RECURRENCE_LINE, closureOf, reappearedIds, stableKey } = require('./backlog-intake.cjs');
const { addDays, isoWeekOf, isoWeekRange, jstDateOf } = require('../metrics/periods.mjs');

/** 総枚数の目安 */
const DEFAULT_BACKLOG_TARGET_CARDS = 200;
/** 起票からこの日数を超えて誰も持っていないカードを数える */
const DEFAULT_UNTRIAGED_MAX_AGE_DAYS = 30;
const NO_WAIT = 'なし';
const DAY_MS = 86_400_000;
/** 実装して終えたとみなす ledger の class。検証の証拠も要る (isDelivered) */
const DELIVERED_CLASSES = new Set(['impl-small', 'impl-large', 'mechanical-gate', 'test-fix', 'indicator-expansion']);
const CLEANUP_CLASSES = new Set(['inbox-triage', 'misconception-close', 'stale']);
/** 外の人・別の環境が持っている executor (待ちが明示されている) */
const EXTERNAL_EXECUTORS = new Set(['ユーザー', 'windows', '別環境']);
const OWNER_EXECUTOR = 'ユーザー';
/** 実行待ちの列に入る優先段。🟢 は再開条件を待つ候補、🟣 はやるかどうかが未決 */
const QUEUE_TIERS = new Set(['high', 'mid']);

/** 運用の上限と目標 (2026-12-15 の依頼の暫定値)。実測を見て変えるときはここだけを直す */
const KPI_WEEKS = 4;
const TARGETS = { queue: 30, filedPerDelivered: 1, untriagedDays: 7, agedRatio: 0.1, mustRate: 0.8 };
/** 起票日の分からない完了がこの割合を超えたら、起票の数を使う KPI を未測定にする */
const MAX_UNKNOWN_FILED_SHARE = 0.1;
const LIMITS = { wip: 3, ownerDecisions: 5 };
/** 枚数の収支を出す期間 (日)。比率の KPI は 28 日の窓を使う */
const BALANCE_DAYS = [7, 14, 28, 90];
const RATIO_DAYS = 28;
/** これより近い日付の追記があれば、滞留でも「調べてはいる」カード */
const ACTIVE_DAYS = 14;
/** Slack に送れた記録 (notify-slack.mjs が書く。この端末だけのファイル) */
const SLACK_SENT_FILE = '.local/slack-notify/sent.json';

/** 自動起票の ID の頭 → 起票元。ほかは本文の `- **起票元** X`、無ければセッション */
const AUTO_SOURCES = [['UI-FIX-', 'UI 検査'], ['CRITIC-PATTERN-', 'ブログの品質監査'], ['GSC-COV-', 'GSC の是正']];
const SESSION_SOURCE = 'セッション';

const isIsoDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value)) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
const daysBetween = (from, to) => Math.floor((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
const isDelivered = (type, attempt) => DELIVERED_CLASSES.has(type) && Boolean(attempt.gate?.pass && attempt.gate.commands?.length);

/**
 * 誰も持っていない古いカードか (DG093)。外部作業 ([実行:ユーザー|windows|別環境])・[進行中]・[待ち:]・
 * 自動処理 ([実行:sweep|機械]) のどれかがあれば持ち主がいる。🟣 (判断待ち)・🟢 (再開条件を待つ候補)・起票日の無いカードは数えない。
 */
function isUntriagedStale(card, now, maxAgeDays) {
  if (!QUEUE_TIERS.has(card.tier) || card.wip || card.waits.length > 0) return false;
  if (card.executor && (EXTERNAL_EXECUTORS.has(card.executor) || backlogLib.SELF_EXECUTABLE.has(card.executor))) return false;
  if (!isIsoDate(card.filed ?? '')) return false;
  return daysBetween(card.filed, now) > maxAgeDays;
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
 *          target?:number, untriagedMaxAgeDays?:number, newCards?:Map<string, number>|null}} input
 *   newCards は git の履歴で数えた週ごとの起票。あれば原票の起票日より優先する (閉じて消えたカードも数えられる)
 */
function buildFlow({ backlogCards, annualCards, ledgerItems, today, weeks, target, untriagedMaxAgeDays, newCards = null }) {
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
  const outcomes = new Map(weekIds.map(week => [week, { week, delivered: 0, cleanup: 0, merged: 0, dropped: 0, other: 0 }]));
  for (const [id, item] of Object.entries(ledgerItems ?? {})) {
    if (!item) continue;
    const attempts = item.attempts ?? [];
    for (const a of attempts) filed(id, a.filed);
    filed(id, item.resolution?.filed);
    if (item.resolution) {
      const date = jstDateOf(item.resolution.at);
      const row = date <= today ? rows.get(isoWeekOf(date)) : null;
      if (row) {
        row.closed += 1;
        outcomes.get(row.week)[item.status] += 1;
      }
    }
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
      if (CLEANUP_CLASSES.has(type)) result.cleanup += 1;
      else if (isDelivered(type, a)) result.delivered += 1;
      else result.other += 1;
    }
  }

  if (newCards) for (const row of rows.values()) row.filed = newCards.get(row.week) ?? 0;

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
      newCards ? '起票は git の履歴で、初めて載った週に数える。' : '起票は現存原票と実行台帳のID・起票日で集計。過去に削除され起票日が残らない分は不明。',
      '完了は台帳の記録日。実装等は検証成功の証拠がある実装・修正・検査・指標拡充。整理は既済・誤認など。統合と見送りは理由と行き先の記録があるもの。未記録の削除は除外。',
    ],
  };
}

const isUnsorted = (c) => !c.hasTagLine || !c.kind || !c.executor || !c.lane;
const needsDecision = (c) => c.tier === 'hold' || c.waits.includes('判断') || c.waits.includes('承認');
const byPriority = (a, b) =>
  Number(a.kind !== backlogLib.DEFECT_KIND) - Number(b.kind !== backlogLib.DEFECT_KIND)
  || backlogLib.TIER_ORDER[a.tier] - backlogLib.TIER_ORDER[b.tier]
  || String(a.due ?? '9999').localeCompare(String(b.due ?? '9999'))
  || String(a.filed ?? '9999').localeCompare(String(b.filed ?? '9999'));
const brief = (c) => ({ id: c.id, title: c.title, tier: c.tier, kind: c.kind, lane: c.lane, filed: c.filed, due: c.due, waits: c.waits, annual: Boolean(c.month) });

function sourceOf(id, body = '') {
  const auto = AUTO_SOURCES.find(([prefix]) => String(id).startsWith(prefix));
  if (auto) return auto[1];
  return body.match(/^- \*\*起票元\*\* (.+)$/m)?.[1].trim() ?? SESSION_SOURCE;
}

/**
 * 検出元のキューにある指摘の数。1 枚のカードが複数の指摘を束ねるので、枚数とは足し引きできない。
 * waiting は処置を待つ数で、記録が無ければ null。
 */
function readDetections(root) {
  const files = {
    'UI 検査': [path.join(datasetDir('page-quality.findings'), 'ui-findings-queue.json'), 'findings'],
    'GSC の是正': [datasetPath('gsc.coverage-queue'), 'queue'],
  };
  /** @type {Record<string, {detected:number, waiting:number|null}>} */
  const result = {};
  for (const [source, [file, key]] of Object.entries(files)) {
    if (!fs.existsSync(path.join(root, file))) continue;
    const rows = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))[key];
    result[source] = { detected: rows.length, waiting: rows.filter((r) => r.status === 'pending').length };
  }
  const criticDir = path.join(root, datasetDir('blog.critic-findings'));
  if (fs.existsSync(criticDir)) {
    const lines = fs.readdirSync(criticDir).filter((f) => f.endsWith('.jsonl'))
      .flatMap((f) => fs.readFileSync(path.join(criticDir, f), 'utf8').split('\n').filter((l) => l.trim()));
    result['ブログの品質監査'] = { detected: lines.length, waiting: null };
  }
  return result;
}

/** 実行台帳での閉じ方。完了の記録が無ければ unrecorded */
function outcomeOf(item) {
  const closure = closureOf(item);
  if (!closure) return 'unrecorded';
  if (closure.state !== 'completed') return closure.state;
  const last = (item.attempts ?? []).findLast((a) => a.outcome === 'completed') ?? {};
  const type = last.class ?? item.class;
  if (isDelivered(type, last)) return 'delivered';
  return CLEANUP_CLASSES.has(type) ? 'cleanup' : 'other';
}

/** 本文に書かれた今日以前の最も新しい日付。起票から日が経っていても、最近調べたカードを見分ける */
function lastTouchedOf(card, today) {
  const dates = [...String(card.body ?? '').matchAll(/\d{4}-\d{2}-\d{2}/g)].map((m) => m[0]).filter((d) => d <= today);
  return [card.filed, ...dates].filter(Boolean).sort().at(-1) ?? null;
}

/** 担当 (実行の区分) ごとの枚数 */
function byExecutorOf(cards, agedIds) {
  return [...new Set(cards.map((c) => c.executor ?? '未設定'))].map((executor) => {
    const own = cards.filter((c) => (c.executor ?? '未設定') === executor);
    return { executor, total: own.length, waiting: own.filter((c) => c.waits.length || c.tier === 'hold').length, aged: own.filter((c) => agedIds.has(c.id)).length };
  }).sort((a, b) => b.total - a.total);
}

/** 無人の処理の実績。run の番号が付いた記録だけを数える (番号は 2026-12-17 から必ず付く) */
function automationOf(cards, ledgerItems, today) {
  const since = addDays(today, -7 * KPI_WEEKS * 2);
  const runs = new Set();
  let handled = 0;
  let closed = 0;
  for (const item of Object.values(ledgerItems)) {
    for (const a of item.attempts ?? []) {
      if (!a.runId || jstDateOf(a.at) < since || jstDateOf(a.at) > today) continue;
      runs.add(a.runId);
      handled += 1;
      if (a.outcome === 'completed') closed += 1;
    }
  }
  const declared = cards.filter((c) => backlogLib.SELF_EXECUTABLE.has(c.executor) && !c.wip);
  const blocked = declared.flatMap((c) => {
    const reason = c.tier === 'hold' ? 'やるかどうかが未決' : c.waits.length ? `待ち: ${c.waits.join('・')}`
      : ledgerItems[c.id]?.status === 'quarantined' ? `連続で失敗して隔離 (${ledgerItems[c.id].quarantine?.lastReason ?? '理由未記録'})`
        : backlogLib.autoDeadEnd(c, ledgerItems[c.id]);
    return reason ? [{ ...brief(c), reason }] : [];
  });
  const blockedIds = new Set(blocked.map((c) => c.id));
  return { since, runs: runs.size, handled, closed, ready: declared.filter((c) => !blockedIds.has(c.id)).map(brief), blocked };
}

/** Slack に最後に送れた日。webhook の有無は値に触れずに確かめられないので、送れた実績だけを見る */
function readSlack(root) {
  const file = path.join(root, SLACK_SENT_FILE);
  if (!fs.existsSync(file)) return { lastSentAt: null, sent: 0 };
  const { lastSentAt = null, keys = [] } = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { lastSentAt, sent: keys.length };
}

/** 起票元ごとの行き先。ledger に記録が残る分だけを数える */
function bySource(cards, ledgerItems, detections) {
  const rows = new Map();
  const rowOf = (source) => {
    if (!rows.has(source)) rows.set(source, { source, ...(detections[source] ?? { detected: null, waiting: null }), open: 0, delivered: 0, cleanup: 0, merged: 0, dropped: 0 });
    return rows.get(source);
  };
  const openIds = new Set(cards.map((c) => c.id));
  for (const c of cards) rowOf(sourceOf(c.id, c.body)).open += 1;
  for (const [id, item] of Object.entries(ledgerItems)) {
    const closure = closureOf(item);
    if (!closure || openIds.has(id)) continue;
    const row = rowOf(sourceOf(id));
    if (closure.state !== 'completed') row[closure.state] += 1;
    else row[isDelivered(item.class, item.attempts?.findLast((a) => a.outcome === 'completed') ?? {}) ? 'delivered' : 'cleanup'] += 1;
  }
  for (const source of Object.keys(detections)) rowOf(source);
  for (const r of rows.values()) {
    const adopted = r.open + r.delivered + r.cleanup + r.merged + r.dropped;
    r.deliveredRate = adopted ? r.delivered / adopted : null;
  }
  return [...rows.values()].sort((a, b) => b.open - a.open || a.source.localeCompare(b.source, 'ja'));
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** 直近 KPI_WEEKS 週に実装して終えたカードの、起票から完了までの日数 */
function leadTimes(ledgerItems, today) {
  const since = addDays(today, -7 * KPI_WEEKS);
  return Object.values(ledgerItems).flatMap((item) => (item.attempts ?? [])
    .filter((a) => a.outcome === 'completed' && isIsoDate(a.filed ?? '') && a.at && isDelivered(a.class ?? item.class, a))
    .filter((a) => jstDateOf(a.at) >= since && jstDateOf(a.at) <= today)
    .map((a) => daysBetween(a.filed, jstDateOf(a.at))));
}

/**
 * 閉じたのに起票日の記録が無い数。起票数はこの分だけ少なく出る。実行台帳が起票日を持つのは 2026-12 の途中からで、
 * それより前に閉じた分は復元できない。
 */
function closedWithoutFiled(ledgerItems, from, to) {
  const within = (at) => Boolean(at) && jstDateOf(at) >= from && jstDateOf(at) <= to;
  return Object.values(ledgerItems).filter((item) => {
    if (item.resolution) return within(item.resolution.at) && !item.resolution.filed;
    const last = (item.attempts ?? []).findLast((a) => a.outcome === 'completed');
    return last && within(last.at) && !item.attempts.some((a) => isIsoDate(a.filed ?? ''));
  }).length;
}

/** 同じキーのカードが 2 枚以上開いている、または閉じたはずの ID が理由なしに開いている数 */
function duplicateCount(cards, ledgerItems) {
  const seen = new Map();
  for (const c of cards) if (c.id) seen.set(stableKey(c.id), (seen.get(stableKey(c.id)) ?? 0) + 1);
  return [...seen.values()].filter((n) => n > 1).length + reappearedIds(cards, ledgerItems).length;
}

/**
 * 運用の状況。
 * @param {{backlogCards:any[], annualCards:any[], improvements:Array<{id:string,title:string,status:string,due:string}>,
 *   mustRatios:Array<{week:string,done:number,planned:number}>, ledgerItems:Record<string, any>, today:string,
 *   detections?:Record<string, {detected:number, waiting:number|null}>,
 *   history?:any, slack?:{lastSentAt:string|null, sent:number}}} input
 *   history は git の履歴 (readHistory)。無ければ収支は出さず、比率は起票日の記録から出す
 *   mustRatios は新しい週から並べた週次レビューの Must の達成数。detections は readDetections の戻り値
 */
function buildStatus({ backlogCards, annualCards, improvements, mustRatios, ledgerItems, today, detections = {}, history = null, slack = { lastSentAt: null, sent: 0 } }) {
  const limit = LIMITS;
  const maxAge = DEFAULT_UNTRIAGED_MAX_AGE_DAYS;
  const flow = buildFlow({ backlogCards, annualCards, ledgerItems, today, weeks: KPI_WEEKS * 2, newCards: history && newCardsByWeek(history, isoWeekOf) });
  const balances = BALANCE_DAYS.flatMap((days) => {
    const b = buildBalance(history, addDays(today, 1 - days), (id) => outcomeOf(ledgerItems[id]));
    return b ? [{ days, ...b }] : [];
  });
  const monthly = balances.find((b) => b.days === RATIO_DAYS && b.reconciled);
  const all = [...backlogCards, ...annualCards];
  const sorted = [...backlogCards].sort(byPriority);
  const decisions = sorted.filter(needsDecision);
  const wip = sorted.filter((c) => c.wip);
  const aged = sorted.filter((c) => isUntriagedStale(c, today, maxAge));
  const workable = backlogCards.filter((c) => !c.waits.length && !c.wip && QUEUE_TIERS.has(c.tier) && !EXTERNAL_EXECUTORS.has(c.executor));
  const candidates = backlogCards.filter((c) => c.tier === 'low').length;
  const unsorted = backlogCards.filter((c) => isUnsorted(c) && (!isIsoDate(c.filed ?? '') || daysBetween(c.filed, today) > TARGETS.untriagedDays));
  const pendingEffects = improvements.filter((r) => r.status === 'effect/pending');
  const overdueEffects = pendingEffects.filter((r) => isIsoDate(r.due) && r.due < today);

  // 今週は途中なので、終わった週だけで割る
  const recent = (rows) => rows.slice(-KPI_WEEKS - 1, -1);
  const sum = (rows, key) => rows.reduce((n, r) => n + r[key], 0);
  const filed = sum(recent(flow.weeks), 'filed');
  const delivered = sum(recent(flow.outcomes), 'delivered');
  const musts = mustRatios.slice(0, KPI_WEEKS);
  const planned = sum(musts, 'planned');
  const leads = leadTimes(ledgerItems, today);
  const decisionAges = decisions.filter((c) => isIsoDate(c.filed ?? '')).map((c) => daysBetween(c.filed, today));
  const kpi = (key, label, value, goal, ok, note) => ({ key, label, value, goal, ok: value === null ? null : ok, note });
  const from = isoWeekRange(recent(flow.weeks)[0].week).monday;
  const to = isoWeekRange(recent(flow.weeks).at(-1).week).sunday;
  const unknownFiled = closedWithoutFiled(ledgerItems, from, to);
  const filedIsReliable = unknownFiled <= (filed + unknownFiled) * MAX_UNKNOWN_FILED_SHARE;
  const ratio = monthly ? monthly.newPerDelivered : delivered && filedIsReliable ? filed / delivered : null;
  const automation = automationOf(backlogCards, ledgerItems, today);
  const agedActive = aged.filter((c) => daysBetween(lastTouchedOf(c, today) ?? c.filed, today) <= ACTIVE_DAYS).length;
  const agedRatio = workable.length ? aged.length / workable.length : null;
  const mustRate = planned ? sum(musts, 'done') / planned : null;
  const duplicates = duplicateCount(all, ledgerItems);
  return {
    today,
    limits: limit,
    now: {
      decisions: { total: decisions.length, shown: decisions.slice(0, limit.ownerDecisions).map(brief) },
      critical: sorted.filter((c) => c.tier === 'high' && c.kind === backlogLib.DEFECT_KIND).map(brief),
      wip: wip.map(brief),
      automatic: automation.ready,
      ownerActions: sorted.filter((c) => c.waits.includes('ログイン') || (c.executor === OWNER_EXECUTOR && !needsDecision(c))).map(brief),
      measuring: { effects: pendingEffects.length, checks: annualCards.filter((c) => c.waits.includes('観測')).length },
      aged: aged.map((c) => ({ ...brief(c), lastTouched: lastTouchedOf(c, today) })),
      overdue: all.filter((c) => isIsoDate(c.due ?? '') && c.due < today).sort((a, b) => a.due.localeCompare(b.due)).map(brief),
      overdueEffects: overdueEffects.map((r) => ({ id: r.id, due: r.due })),
    },
    flow,
    balances,
    automation,
    byExecutor: byExecutorOf(backlogCards, new Set(aged.map((c) => c.id))),
    slack,
    sources: bySource(all, ledgerItems, detections),
    kpis: [
      kpi('filedPerDelivered', '起票 ÷ 実装完了 (直近 4 週)', ratio, '1 以下', ratio !== null && ratio <= TARGETS.filedPerDelivered, monthly
        ? `直近 ${RATIO_DAYS} 日に新しく載った ${monthly.entered.new}・実装完了 ${monthly.out.delivered} (git の履歴)`
        : `起票 ${filed} 以上・実装完了 ${delivered}${unknownFiled ? `・起票日の記録が無い完了 ${unknownFiled}` : ''}`),
      kpi('duplicates', '同じ原因の重複', duplicates, '0', duplicates === 0, '同じ検出元・同じキーの二重と、閉じた ID の戻り'),
      kpi('recurred', '直したのに再発して開いている枚数', all.filter((c) => RECURRENCE_LINE.test(c.body)).length, null, null, '閉じた後に再検出され、再発として載ったカード。記録は 2026-12-15 から'),
      kpi('unsorted', `${TARGETS.untriagedDays} 日を超えた未選別`, unsorted.length, '0', unsorted.length === 0, '種類・実行・領域のどれかが無いカード'),
      kpi('queue', '実行待ちの枚数', workable.length, `${TARGETS.queue} 程度`, workable.length <= TARGETS.queue, `ほかに再開条件を待つ候補 (🟢) が ${candidates} 枚`),
      kpi('agedRatio', `${maxAge} 日を超えた実行待ちの割合`, agedRatio, '10% 以下', agedRatio !== null && agedRatio <= TARGETS.agedRatio, `${aged.length} / ${workable.length} 枚。このうち ${agedActive} 枚は直近 ${ACTIVE_DAYS} 日に記録の追記がある`),
      kpi('mustRate', '週次の最優先の達成率 (直近 4 週)', mustRate, '80% 以上', mustRate !== null && mustRate >= TARGETS.mustRate, musts.map((m) => `${m.week} ${m.done}/${m.planned}`).join('・') || '週次レビューに記録が無い'),
      kpi('leadTime', '起票から実装完了までの日数 (中央値)', monthly ? monthly.lead.median : median(leads), null, null, monthly
        ? `直近 ${RATIO_DAYS} 日・${monthly.lead.n} 枚。平均 ${monthly.lead.mean?.toFixed(1) ?? '—'}・9 割が ${monthly.lead.p90 ?? '—'} 日以内`
        : `直近 ${KPI_WEEKS} 週・起票日の分かる ${leads.length} 枚`),
      kpi('unrecorded', `記録を残さずに消えたカード (直近 ${RATIO_DAYS} 日)`, monthly ? monthly.out.unrecorded : null, '0', monthly?.out.unrecorded === 0, monthly ? '実行台帳に閉じ方が無い削除。実装完了には数えない' : 'git の履歴を読めない'),
      kpi('decisionAge', 'オーナーの判断を待つカードの経過日数 (中央値)', median(decisionAges), null, null, `起票からの日数。判断待ちに変わった日は記録が無い。${decisionAges.length} 枚`),
      kpi('ownerMinutes', 'オーナーの管理作業の時間', null, '週 30 分以内', null, '作業時間の記録が無い'),
      kpi('effectChecked', '完了した施策の効果の確認率', null, '90% 以上', null, `判定すると行が消えるので分母を復元できない。いま期限を過ぎた判定待ちは ${overdueEffects.length} / ${pendingEffects.length} 件`),
    ],
  };
}

/** 台帳を読んで運用の状況を組み立てる。CLI・管理画面・通知の共通の入口 */
function readStatus(root, today) {
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
  return buildStatus({
    backlogCards: backlogLib.parseBacklog(read(datasetPath('agent.todo-backlog'))),
    annualCards: backlogLib.parseAnnual(read(path.join(datasetDir('agent.todo'), backlogLib.ANNUAL_FILE))),
    improvements: parseImprovementRows(read(datasetPath('agent.todo-improvements'))),
    mustRatios: readReviews(root).flatMap((r) => {
      const ratio = parseMustRatio(r.text);
      return ratio ? [{ week: r.week, ...ratio }] : [];
    }),
    ledgerItems: JSON.parse(read(datasetPath('agent.backlog-loop'))).items,
    today,
    detections: readDetections(root),
    history: readHistory(root, addDays(today, -Math.max(...BALANCE_DAYS))),
    slack: readSlack(root),
  });
}

/** KPI の値の表示。CLI・管理画面・通知で同じ書き方にする */
function formatKpiValue(kpi) {
  if (kpi.value === null) return '未測定';
  if (/Ratio$|Rate$/.test(kpi.key)) return `${(kpi.value * 100).toFixed(0)}%`;
  return Number.isInteger(kpi.value) ? String(kpi.value) : kpi.value.toFixed(1);
}

module.exports = {
  LIMITS,
  DEFAULT_UNTRIAGED_MAX_AGE_DAYS,
  buildFlow,
  buildStatus,
  daysBetween,
  formatKpiValue,
  isIsoDate,
  isUntriagedStale,
  readStatus,
  sourceOf,
};
