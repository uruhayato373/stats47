'use strict';

/**
 * git の履歴から、バックログの枚数の収支を ID 単位で作る。
 *
 * 期首 + 入ったカード − 出たカード = 期末 が必ず合うように、枚数の差ではなく ID の出入りを追う。出たカードの行き先は
 * 実行台帳で分け、記録の無い削除は「記録なし」に残す (実装完了に数えない)。
 * 原票の `[起票:]` と実行台帳だけでは、起票日を残さずに消えたカードを数えられない (2026-12-17 の実測で、直近 4 週の完了のうち
 * 180 件)。git の履歴には入った日も出た日も残っている。
 *
 * 履歴が足りないとき (浅い clone) は null を返す。0 で埋めない。
 */

const { execFileSync } = require('node:child_process');

const { datasetPath } = require('../../../../config/datasets.mjs');
const { parseAnnual, parseBacklog } = require('./backlog-lib.cjs');
const { jstDateOf } = require('../metrics/periods.mjs');

const FILES = { backlog: datasetPath('agent.todo-backlog'), annual: datasetPath('agent.todo-annual') };
const MAX_BUFFER = 512 * 1024 * 1024;
const HEADING = /^([+-])### \[([A-Z0-9]+(?:-[A-Z0-9]+)+)\]/;
const FILED = /^[+-]タグ:.*\[起票:(\d{4}-\d{2}-\d{2})\]/;

/**
 * `git log -p -U0` の出力から、コミットごとに増えた・減った ID を取り出す。同じコミットの中で見出しが動いただけの ID は打ち消す。
 * @returns {Array<{date:string, backlog:{in:string[],out:string[]}, annual:{in:string[],out:string[]}, filed:Record<string,string>}>}
 */
function parseLog(text) {
  const commits = [];
  let current = null;
  let file = null;
  let last = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('commit ')) {
      current = { date: jstDateOf(line.slice(7)), raw: { backlog: new Map(), annual: new Map() }, filed: {} };
      commits.push(current);
      file = last = null;
    } else if (line.startsWith('diff --git ')) {
      file = Object.keys(FILES).find((key) => line.endsWith(` b/${FILES[key]}`)) ?? null;
      last = null;
    } else if (current && file) {
      const heading = HEADING.exec(line);
      if (heading) {
        last = heading[2];
        const net = current.raw[file];
        net.set(last, (net.get(last) ?? 0) + (heading[1] === '+' ? 1 : -1));
      } else if (last) {
        const filed = FILED.exec(line);
        if (filed) current.filed[last] ??= filed[1];
      }
    }
  }
  const split = (net) => ({ in: [...net].filter(([, n]) => n > 0).map(([id]) => id), out: [...net].filter(([, n]) => n < 0).map(([id]) => id) });
  return commits.map(({ raw, ...c }) => ({ ...c, backlog: split(raw.backlog), annual: split(raw.annual) }));
}

/** since (YYYY-MM-DD) より前の最後のコミットを起点に履歴を読む。起点が無ければ null */
function readHistory(root, since) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: MAX_BUFFER, stdio: ['ignore', 'pipe', 'ignore'] });
  const at = (ref, file, parse) => {
    let text;
    try {
      text = git('show', `${ref}:${file}`);
    } catch {
      return {}; // その時点にファイルが無い (annual.md は 2026-11 に作った)
    }
    return Object.fromEntries(parse(text).filter((c) => c.id).map((c) => [c.id, c.filed]));
  };
  try {
    const base = git('rev-list', '--first-parent', '-1', `--before=${since}T00:00:00+09:00`, 'HEAD').trim();
    if (!base) return null;
    const log = git('log', '-m', '--first-parent', '--reverse', '-p', '-U0', '--format=commit %cI', `${base}..HEAD`, '--', ...Object.values(FILES));
    return {
      since,
      start: { backlog: at(base, FILES.backlog, parseBacklog), annual: at(base, FILES.annual, parseAnnual) },
      end: { backlog: at('HEAD', FILES.backlog, parseBacklog), annual: at('HEAD', FILES.annual, parseAnnual) },
      commits: parseLog(log),
    };
  } catch {
    return null;
  }
}

/** 昇順に並べた値の百分位 (最近順位法) */
function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
}

/**
 * from の日の始まりから今までの収支。
 * @param {any} history readHistory の戻り値
 * @param {string} from YYYY-MM-DD
 * @param {(id:string)=>'delivered'|'cleanup'|'merged'|'dropped'|'other'|'unrecorded'} outcomeOf 実行台帳での閉じ方
 */
function buildBalance(history, from, outcomeOf) {
  if (!history || from < history.since) return null;
  const open = new Set(Object.keys(history.start.backlog));
  const annual = new Set(Object.keys(history.start.annual));
  const filed = { ...history.start.annual, ...history.start.backlog };
  const leftOn = new Map();
  let opening = null;
  const entered = new Set();
  let newCards = 0;
  let fromAnnual = 0;
  let reopened = 0;
  for (const c of history.commits) {
    if (c.date >= from && !opening) opening = new Set(open);
    for (const [id, date] of Object.entries(c.filed)) filed[id] ??= date;
    for (const id of c.backlog.in) {
      if (opening && !opening.has(id) && !entered.has(id)) {
        entered.add(id);
        if (annual.has(id)) fromAnnual += 1;
        else if (leftOn.has(id)) reopened += 1;
        else newCards += 1;
      }
      open.add(id);
    }
    for (const id of c.backlog.out) {
      open.delete(id);
      leftOn.set(id, c.date);
    }
    for (const id of c.annual.in) annual.add(id);
    for (const id of c.annual.out) annual.delete(id);
  }
  opening ??= new Set(open);
  const closing = new Set(Object.keys(history.end.backlog));
  const out = { delivered: 0, cleanup: 0, merged: 0, dropped: 0, other: 0, annual: 0, unrecorded: 0 };
  const unrecordedIds = [];
  const leadDays = [];
  for (const id of [...opening, ...entered]) {
    if (closing.has(id)) continue;
    const to = id in history.end.annual ? 'annual' : outcomeOf(id);
    out[to] += 1;
    if (to === 'unrecorded') unrecordedIds.push(id);
    if (to === 'delivered' && filed[id]) leadDays.push(Math.round((Date.parse(leftOn.get(id)) - Date.parse(filed[id])) / 86_400_000));
  }
  const left = Object.values(out).reduce((a, b) => a + b, 0);
  return {
    from,
    opening: opening.size,
    entered: { new: newCards, fromAnnual, reopened },
    out,
    closing: closing.size,
    // 履歴の読み落としがあれば合わなくなる。合わない収支を正しい数として出さないための検算
    reconciled: opening.size + entered.size - left === closing.size && [...closing].every((id) => opening.has(id) || entered.has(id)),
    newPerDelivered: out.delivered ? newCards / out.delivered : null,
    lead: { n: leadDays.length, mean: leadDays.length ? leadDays.reduce((a, b) => a + b, 0) / leadDays.length : null, median: percentile(leadDays, 0.5), p90: percentile(leadDays, 0.9) },
    unrecordedIds,
  };
}

/** 週ごとに初めて入ったカードの数 (年間計画からの戻りと、再び開いたものを除く)。weekOf は日付 → ISO 週 */
function newCardsByWeek(history, weekOf) {
  const known = new Set([...Object.keys(history.start.backlog), ...Object.keys(history.start.annual)]);
  const weeks = new Map();
  for (const c of history.commits) {
    for (const id of [...c.backlog.in, ...c.annual.in]) {
      if (known.has(id)) continue;
      known.add(id);
      weeks.set(weekOf(c.date), (weeks.get(weekOf(c.date)) ?? 0) + 1);
    }
  }
  return weeks;
}

module.exports = { buildBalance, newCardsByWeek, parseLog, percentile, readHistory };
