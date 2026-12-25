'use strict';

/**
 * バックログの起票の選別 (純関数)。起票する経路はすべてここを通る。
 *
 * - 自動起票 (UI 検査・ブログの critic・GSC 是正) と、セッションの起票 (`npm run backlog -- file`) が同じ規則で
 *   「載せる / 既存の 1 枚に寄せる / 載せない」を決める。
 * - 照合する相手は 3 つ: 開いているカード (backlog + annual)、開いているカードが引き受けた旧 ID (`統合対象`)、
 *   実行台帳に残る閉じ方の履歴 (完了・統合・見送り)。親カードが消えても、統合した ID の行き先は履歴でたどれる。
 * - 載せなかった検出は捨てない。検出元のキュー (data/) に残り、次の回にまた選別される。
 *
 * I/O を持たない。読み書きは入口 (.claude/scripts/backlog-loop/backlog-store.mjs) が持つ。
 * 正典: `.claude/rules/todo-standards.md` §7
 */

const { fenceTracker, openBacklogIds, parseAnnual, parseBacklog, reviewHandoffs, TIER, WAIT_PLACEMENT } = require('./backlog-lib.cjs');

/** 題がこの値以上似ていれば「同じ仕事かもしれない」として示す (文字 2 つ組の Dice 係数) */
const SIMILAR_TITLE_MIN = 0.5;
const SIMILAR_MAX = 5;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** 統合の連鎖をたどる上限 (循環した記録で止まらなくなるのを防ぐ) */
const MERGE_CHAIN_MAX = 20;

/**
 * 重複を見分けるキー。自動起票の ID は末尾に起票日 (YYYYMMDD) を持つので、それを除いて照合する。
 * 日付ごと比べると、見送り・統合した指摘が翌週に別の ID で載り直す。
 */
const stableKey = (id) => String(id ?? '').replace(/-\d{8}$/, '');

/**
 * 実行台帳から、この ID の閉じ方を探す。完了は ID の完全一致だけを見る (日付付きの ID は 10 件ずつの束で、
 * 前の束の完了は次の束の再発ではない)。統合・見送りは同じキーの最も新しいものを見る。
 */
function findClosure(id, ledgerItems) {
  const exact = closureOf(ledgerItems[id]);
  if (exact) return { id, ...exact };
  const key = stableKey(id);
  return Object.entries(ledgerItems)
    .filter(([other, item]) => ['merged', 'dropped'].includes(item.status) && stableKey(other) === key)
    .map(([other, item]) => ({ id: other, ...closureOf(item) }))
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] ?? null;
}

/** 実行台帳の 1 件 → 閉じ方。開いている・隔離中は null */
function closureOf(item) {
  if (!item) return null;
  if (item.status === 'merged' || item.status === 'dropped') return { state: item.status, ...item.resolution };
  if (item.status === 'completed') return { state: 'completed', at: item.completedAt ?? null };
  return null;
}

/** 統合の行き先を最後までたどった ID。統合されていなければ自分自身 */
function resolveMergedId(id, ledgerItems) {
  let current = id;
  for (let i = 0; i < MERGE_CHAIN_MAX; i += 1) {
    const closure = closureOf(ledgerItems[current]);
    if (closure?.state !== 'merged' || !closure.into) return current;
    current = closure.into;
  }
  throw new Error(`統合の記録が循環している: ${id}`);
}

/** 旧 ID を引き受けている開いたカードの ID (`統合対象` の行)。無ければ null */
function adopterOf(id, cards) {
  for (const card of cards) {
    const fenced = fenceTracker();
    for (const line of String(card.body ?? '').split('\n')) {
      if (!fenced(line) && line.startsWith('- **統合対象** ') && line.split(/\s+/).some((old) => stableKey(old) === stableKey(id))) return card.id;
    }
  }
  return null;
}

const normalizeTitle = (text) => String(text ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

function bigrams(text) {
  const chars = [...normalizeTitle(text)];
  return new Set(chars.slice(1).map((c, i) => chars[i] + c));
}

function titleSimilarity(a, b) {
  const x = bigrams(a);
  const y = bigrams(b);
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const g of x) if (y.has(g)) shared += 1;
  return (2 * shared) / (x.size + y.size);
}

/** 題の似た開いているカード (似ている順)。判断の材料で、機械はこれだけで統合しない */
function similarCards(title, cards) {
  return cards
    .map((c) => ({ id: c.id, title: c.title, score: titleSimilarity(title, c.title) }))
    .filter((r) => r.score >= SIMILAR_TITLE_MIN)
    .sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)))
    .slice(0, SIMILAR_MAX);
}

/**
 * 1 件の起票をどう扱うかを決める。
 *
 * action:
 *   file    載せる (recurrence=true は、閉じた後に再発したもの)
 *   exists  同じ ID が開いている。何もしない
 *   adopted 統合先のカード (into) が開いている。そちらへ寄せる
 *   dropped 見送り済みで、再検討の条件がまだ来ていない
 *   similar 題の似たカードがある (interactive のときだけ)。違いを書かないと載せない
 *
 * 重大 (critical) は見送りで隠さない。再発の判定は、閉じた ID がもう一度検出されたことだけを根拠にする。
 *
 * @param {{id:string, title:string, critical?:boolean}} draft
 * @param {{cards:any[], ledgerItems:Record<string, any>, today:string, interactive?:boolean, newBecause?:string|null, reopenBecause?:string|null}} ctx
 */
function decideIntake(draft, { cards, ledgerItems, today, interactive = false, newBecause = null, reopenBecause = null }) {
  const open = cards.find((c) => c.id && stableKey(c.id) === stableKey(draft.id));
  if (open) return { action: 'exists', into: open.id };
  const adopter = adopterOf(draft.id, cards);
  if (adopter) return { action: 'adopted', into: adopter };

  const closure = findClosure(draft.id, ledgerItems);
  if (closure?.state === 'merged') {
    const into = resolveMergedId(closure.id, ledgerItems);
    if (cards.some((c) => c.id === into)) return { action: 'adopted', into };
    // 統合先も閉じている。もう一度見つかったなら、直したはずのものが再発している
    return { action: 'file', recurrence: true, previous: closure };
  }
  if (closure?.state === 'dropped') {
    const due = ISO_DATE.test(closure.reopenWhen ?? '') && closure.reopenWhen <= today;
    if (!draft.critical && !due && !reopenBecause) {
      return { action: 'dropped', reason: closure.reason, reopenWhen: closure.reopenWhen ?? null };
    }
    return { action: 'file', recurrence: true, previous: closure };
  }
  if (closure?.state === 'completed') return { action: 'file', recurrence: true, previous: closure };

  if (interactive && !newBecause) {
    const similar = similarCards(draft.title, cards);
    if (similar.length) return { action: 'similar', similar };
  }
  return { action: 'file', recurrence: false };
}

/** 再発として載ったカードに付く行 (recurrenceLine が書く) */
const RECURRENCE_LINE = /^- \*\*再発\*\* /m;

/** 再発して載せるカードに、前回どう閉じたかの 1 行を足す */
function recurrenceLine(previous, today) {
  const how = { completed: '完了', merged: `${previous.into} へ統合`, dropped: '見送り' }[previous.state];
  const why = previous.reason ? `。前回の理由: ${previous.reason}` : '';
  return `- **再発** ${today} に再検出。前回は ${String(previous.at ?? '日付不明').slice(0, 10)} に${how}${why}`;
}

/**
 * 自動起票をまとめて選別する。検出元ごとに、同時に開いておく枚数 (maxOpen) を超えた分は載せずに次回へ回す。
 * 重大は枚数の上限の外に置く (上限で隠れないようにする)。
 *
 * @param {Array<{id:string,title?:string,tier?:string,critical?:boolean,markdown:string}>} drafts 優先順に並べて渡す
 * @param {{cards:any[], ledgerItems:Record<string, any>, today:string, prefix:string, maxOpen:number}} ctx
 */
function planIntake(drafts, { cards, ledgerItems, today, prefix, maxOpen }) {
  const accepted = [];
  const held = [];
  let open = cards.filter((c) => c.id?.startsWith(`${prefix}-`)).length;
  for (const draft of drafts) {
    const decision = decideIntake({ title: '', ...draft }, { cards, ledgerItems, today });
    if (decision.action !== 'file') {
      held.push({ id: draft.id, ...decision });
    } else if (!draft.critical && open >= maxOpen) {
      held.push({ id: draft.id, action: 'over-limit', reason: `${prefix} は同時に ${maxOpen} 枚まで` });
    } else {
      open += 1;
      const markdown = decision.recurrence ? `${draft.markdown}\n${recurrenceLine(decision.previous, today)}` : draft.markdown;
      accepted.push({ ...draft, markdown, recurrence: decision.recurrence });
    }
  }
  return { accepted, held };
}

/**
 * tier 見出しの直後にカードを差し込む。同じ ID が既にあれば差し込まない (何度呼んでも増えない)。
 * 見出しが無い tier のカードは差し込まない。tier の既定は 🟡。
 */
function insertCards(backlogText, cards) {
  const lines = String(backlogText).split('\n');
  const present = openBacklogIds(parseBacklog(backlogText));
  const inserted = [];
  for (const card of cards) {
    if (present.has(card.id)) continue;
    const heading = lines.findIndex((line) => line.startsWith(`## ${card.tier ?? '🟡'}`));
    if (heading < 0) continue;
    lines.splice(heading + 1, 0, '', ...card.markdown.split('\n'));
    present.add(card.id);
    inserted.push(card.id);
  }
  return { text: lines.join('\n'), inserted };
}

function cardById(text, id, parse) {
  const matches = parse(text).filter((c) => c.id === id);
  if (matches.length !== 1) throw new Error(`${id} のカードが ${matches.length} 枚ある (1 枚のときだけ扱う)`);
  return matches[0];
}

/** カードを 1 枚消す。前後の空行は 1 行にそろえる。parse は parseBacklog か parseAnnual */
function removeCard(text, id, parse = parseBacklog) {
  const card = cardById(text, id, parse);
  const lines = String(text).split('\n');
  const head = lines.slice(0, card.startLine - 1);
  const tail = lines.slice(card.endLine);
  while (head.length && head.at(-1).trim() === '') head.pop();
  while (tail.length && tail[0].trim() === '') tail.shift();
  return [...head, '', ...tail].join('\n');
}

/** 年間計画の `## YYYY-MM` の直後にカードを差し込む。月の見出しが無ければ、月の順になる位置に作る */
function insertAnnualCard(text, month, markdown) {
  const lines = String(text).split('\n');
  const heading = `## ${month}`;
  let at = lines.findIndex((l) => l.trim() === heading);
  if (at < 0) {
    const later = lines.findIndex((l) => /^## \d{4}-\d{2}$/.test(l.trim()) && l.trim() > heading);
    at = later < 0 ? lines.length : later;
    lines.splice(at, 0, heading, '');
  }
  lines.splice(at + 1, 0, '', ...markdown.split('\n'));
  return lines.join('\n');
}

/** タグ行の 1 軸を差し替える。values が空なら消す */
function setTag(tagLine, pattern, values) {
  return [tagLine.replace(pattern, ''), ...values].join(' ').replace(/ {2,}/g, ' ').trimEnd();
}

/**
 * 開いたカードの優先段・期日・進行中・待ちを変え、置き場も合わせる。理由の行 (note) を必ず残す。
 * 置き場は待ちの理由から決まる: 時期・観測を待つものは年間計画の期日の月、それ以外は backlog の優先段。起票日は変えない。
 *
 * @param {{backlog:string, annual:string}} texts
 * @param {string} id
 * @param {{tier?:string, due?:string|null, wip?:boolean, waits?:string[], executor?:string, step?:string, agents?:Set<string>}} change tier は high/mid/low/hold。書かない軸は変えない
 * @param {string} note カードの末尾に足す行
 */
function updateCard(texts, id, change, note) {
  const source = parseBacklog(texts.backlog).some((c) => c.id === id) ? 'backlog' : 'annual';
  const parse = source === 'backlog' ? parseBacklog : parseAnnual;
  const card = cardById(texts[source], id, parse);
  const waits = change.waits ?? card.waits;
  const due = change.due === undefined ? card.due : change.due;
  const target = waits.some((w) => WAIT_PLACEMENT[w]) ? 'annual' : 'backlog';
  if (target === 'annual' && !ISO_DATE.test(due ?? '')) throw new Error(`${id}: [待ち:${waits.join('/')}] には期日が要る`);

  const all = String(texts[source]).split('\n');
  const lines = all.slice(card.startLine - 1, card.endLine);
  const tagAt = lines.findIndex((l) => l.startsWith('タグ:'));
  if (tagAt < 0) throw new Error(`${id}: タグ行が無い`);
  if (change.step !== undefined) {
    const fenced = fenceTracker();
    const prefix = /^- \*\*(?:引継ぎ|担当工程)\*\*/;
    const targets = lines.flatMap((line, index) => !fenced(line) && prefix.test(line) ? [index] : []);
    if (targets.length !== 1 || /[\r\n]/.test(change.step)) throw new Error(`${id}: 担当工程か引継ぎを1行だけ指定`);
    const at = targets[0];
    lines[at] = lines[at].match(prefix)[0] + ' ' + change.step;
    reviewHandoffs([{ ...card, body: lines.join('\n') }], {
      all: true, agents: change.agents, ledgerItems: {}, quarantined: new Set(),
    });
  }
  if (change.due !== undefined) lines[tagAt] = setTag(lines[tagAt], /\[期日:[^\]]*\]/g, due ? [`[期日:${due}]`] : []);
  if (change.wip !== undefined) lines[tagAt] = setTag(lines[tagAt], /\[進行中\]/g, change.wip ? ['[進行中]'] : []);
  if (change.executor) lines[tagAt] = lines[tagAt].replace(/\[実行:[^\]]*\]/, `[実行:${change.executor}]`);
  if (change.waits) lines[tagAt] = setTag(lines[tagAt], /\[待ち:[^\]]*\]/g, waits.map((w) => `[待ち:${w}]`));
  const markdown = [...lines, note].join('\n');

  const tier = change.tier ?? (source === 'backlog' ? card.tier : 'mid');
  const moves = source !== target || (target === 'backlog' && tier !== card.tier) || (target === 'annual' && due.slice(0, 7) !== card.due?.slice(0, 7));
  if (!moves) {
    all.splice(card.startLine - 1, card.endLine - card.startLine + 1, ...lines, note);
    return { ...texts, [source]: all.join('\n') };
  }
  const next = { ...texts, [source]: removeCard(texts[source], id, parse) };
  if (target === 'annual') return { ...next, annual: insertAnnualCard(next.annual, due.slice(0, 7), markdown) };
  const { text, inserted } = insertCards(next.backlog, [{ id, tier: TIER_EMOJI[tier], markdown }]);
  if (!inserted.length) throw new Error(`${id}: 優先段 ${tier} の見出しが無い`);
  return { ...next, backlog: text };
}

/** 既存のカードの末尾に 1 行足す。同じ行が既にあれば何もしない */
function appendLine(text, id, line, parse = parseBacklog) {
  const card = cardById(text, id, parse);
  const lines = String(text).split('\n');
  if (lines.slice(card.startLine - 1, card.endLine).includes(line)) return text;
  lines.splice(card.endLine, 0, line);
  return lines.join('\n');
}

/** 親カードに旧 ID の引き受けを書く (`- **統合対象** A B`)。行が無ければ足す */
function adoptId(text, parentId, childIds, parse = parseBacklog) {
  const card = cardById(text, parentId, parse);
  const lines = String(text).split('\n');
  const marker = '- **統合対象** ';
  const at = lines.findIndex((l, i) => i >= card.startLine && i < card.endLine && l.startsWith(marker));
  if (at < 0) return appendLine(text, parentId, marker + childIds.join(' '), parse);
  const ids = new Set([...lines[at].slice(marker.length).trim().split(/\s+/), ...childIds]);
  lines[at] = marker + [...ids].join(' ');
  return lines.join('\n');
}

/**
 * 閉じたはずの ID が、再発の理由を書かずに開いているもの。CLI を通らない手編集・古い枝のマージを見つける。
 * 完了の ID は、以前から記録の後に行を残す使い方があるため対象にしない。
 */
function reappearedIds(cards, ledgerItems) {
  return cards
    .filter((c) => c.id && ['merged', 'dropped'].includes(closureOf(ledgerItems[c.id])?.state))
    .filter((c) => !RECURRENCE_LINE.test(c.body))
    .map((c) => ({ id: c.id, line: c.line, ...closureOf(ledgerItems[c.id]) }));
}

/** tier の内部値 (high など) → 見出しの絵文字 */
const TIER_EMOJI = Object.fromEntries(Object.entries(TIER).map(([emoji, tier]) => [tier, emoji]));

module.exports = {
  SIMILAR_TITLE_MIN,
  TIER_EMOJI,
  adoptId,
  appendLine,
  closureOf,
  decideIntake,
  insertCards,
  planIntake,
  reappearedIds,
  RECURRENCE_LINE,
  recurrenceLine,
  removeCard,
  resolveMergedId,
  similarCards,
  stableKey,
  titleSimilarity,
  updateCard,
};
