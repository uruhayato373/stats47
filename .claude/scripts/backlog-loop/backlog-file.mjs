#!/usr/bin/env node
/**
 * バックログの起票・観測の追記・統合・見送り・完了の入口。backlog.md を直接編集せず、これを使う。
 *
 *   npm run backlog -- show <ID>                     1 枚だけ読む (閉じた ID は行き先と理由を出す)
 *   npm run backlog -- search <語>                   題・本文から開いているカードを探す
 *   npm run backlog -- file --id X --title T --body-file F --category C --kind K --executor E --lane L
 *                           [--tier high|mid|low|hold] [--due D] [--waits 承認,ログイン] [--verify CMD] [--source 名前]
 *                           [--new-because 違い] [--reopen-because 理由] [--critical] [--dry-run]
 *   npm run backlog -- observe --id X --note 見えたこと
 *   npm run backlog -- update --id X --reason 実測か決定 [--tier high|mid|low|hold] [--due D] [--wip on|off] [--waits 観測|none] [--executor 対話]
 *                           [--step '[M] `担当名` 最初の工程'] 既存の担当工程または引継ぎを1行だけ更新
 *                           待ちの理由が時期・観測なら年間計画へ、それ以外は backlog へ、置き場も移す
 *   npm run backlog -- merge --id 旧 --into 親 --reason 理由 [--evidence 根拠]
 *   npm run backlog -- drop --id X --reason 理由 --reopen-when 日付か条件 [--evidence 根拠]
 *   npm run backlog -- done --id X --class C --gate-commands "a,b" --gate-pass --evidence 根拠 [--model M]
 *
 * 終了コード: 0 = 書いた・表示した / 2 = 使い方の誤り / 3 = 載せなかった (既にある・似ている・見送り済み)
 * 正典: `.claude/rules/todo-standards.md` §7
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';

import { createStore, todayJst } from './backlog-store.mjs';
import { main as recordOutcome } from './record-backlog-outcome.mjs';

const require = createRequire(import.meta.url);
const lib = require('../../../packages/ops/src/management/backlog-lib.cjs');
const { closureOf, resolveMergedId, TIER_EMOJI } = require('../../../packages/ops/src/management/backlog-intake.cjs');

const HELD_EXIT = 3;
const STRING_OPTIONS = ['id', 'title', 'body-file', 'category', 'kind', 'executor', 'lane', 'tier', 'due', 'waits', 'verify', 'step',
  'source', 'new-because', 'reopen-because', 'note', 'into', 'reason', 'reopen-when', 'evidence', 'wip',
  'class', 'outcome', 'gate-commands', 'model', 'effort', 'run-id', 'turns', 'cost-usd', 'follow-ups'];

function need(values, names) {
  const missing = names.filter((n) => !values[n]?.trim());
  if (missing.length) throw new Error(`要る引数が無い: ${missing.map((n) => `--${n}`).join(' ')}`);
}

function oneOf(name, value, allowed) {
  if (!allowed.includes(value)) throw new Error(`--${name} は ${allowed.join(' / ')} のどれか: ${value}`);
}

function draftOf(values) {
  need(values, ['id', 'title', 'body-file', 'category', 'kind', 'executor', 'lane']);
  const tier = values.tier ?? 'mid';
  const waits = values.waits ? values.waits.split(',').map((w) => w.trim()) : [];
  if (!lib.ID_PATTERN.test(values.id)) throw new Error(`ID の形が違う: ${values.id}`);
  oneOf('tier', tier, Object.keys(TIER_EMOJI));
  oneOf('category', values.category, lib.CANONICAL_CATEGORIES);
  oneOf('kind', values.kind, lib.KINDS);
  oneOf('executor', values.executor, lib.EXECUTORS);
  for (const w of waits) oneOf('waits', w, lib.WAITS);
  for (const w of waits) {
    if (lib.WAIT_PLACEMENT[w]) throw new Error(`[待ち:${w}] は backlog に置かない (${lib.WAIT_PLACEMENT[w]} へ)`);
  }
  const body = fs.readFileSync(values['body-file'], 'utf8').trim();
  if (!/完了条件/.test(body)) throw new Error('本文に「完了条件」が無い。何が確かめられたら閉じるかを書く');
  const tags = [
    values.category, `種類:${values.kind}`, `実行:${values.executor}`, ...(values.verify ? [`検証:${values.verify}`] : []),
    `起票:${todayJst()}`, ...(values.due ? [`期日:${values.due}`] : []), `領域:${values.lane}`, ...waits.map((w) => `待ち:${w}`),
  ];
  const source = values.source ? `\n- **起票元** ${values.source}` : '';
  return {
    id: values.id,
    title: values.title,
    tier: TIER_EMOJI[tier],
    critical: values.critical,
    markdown: `### [${values.id}] ${values.title}\nタグ: ${tags.map((t) => `[${t}]`).join(' ')}\n\n${body}${source}`,
  };
}

function changeOf(values) {
  const change = {};
  if (values.step !== undefined) {
    change.step = values.step;
    change.agents = new Set(fs.readdirSync(new URL('../../agents/', import.meta.url))
      .filter((name) => name.endsWith('.md') && name !== 'README.md').map((name) => name.slice(0, -3)));
  }
  if (values.tier) { oneOf('tier', values.tier, Object.keys(TIER_EMOJI)); change.tier = values.tier; }
  if (values.due) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.due)) throw new Error(`--due は YYYY-MM-DD: ${values.due}`);
    change.due = values.due;
  }
  if (values.wip) { oneOf('wip', values.wip, ['on', 'off']); change.wip = values.wip === 'on'; }
  if (values.executor) { oneOf('executor', values.executor, lib.EXECUTORS); change.executor = values.executor; }
  if (values.waits) {
    change.waits = values.waits === 'none' ? [] : values.waits.split(',').map((w) => w.trim());
    for (const w of change.waits) oneOf('waits', w, lib.WAITS);
  }
  if (!Object.keys(change).length) throw new Error('変える軸が無い (--tier / --due / --wip / --waits / --executor)');
  return change;
}

function explain(decision, id) {
  if (decision.action === 'exists') return `${id} は既に開いている。観測は observe で足す`;
  if (decision.action === 'adopted') return `${id} は ${decision.into} に統合済み。observe --id ${decision.into} で足す`;
  if (decision.action === 'dropped') return `${id} は見送り済み (${decision.reason})。再検討の条件: ${decision.reopenWhen}。条件が変わったなら --reopen-because を付ける`;
  return [`似たカードが開いている。同じ原因なら observe で足し、別の仕事なら違いを --new-because に書く:`,
    ...decision.similar.map((s) => `  - ${s.id} (${s.score.toFixed(2)}) ${s.title}`)].join('\n');
}

function show(store, id) {
  const card = store.readCards().find((c) => c.id === id);
  if (card) {
    console.log(`### [${card.id}] ${card.title}\n(${card.source} L${card.line})\nタグ: ${card.tokens.map((t) => `[${t}]`).join(' ')}\n\n${card.body}`);
    return 0;
  }
  const { items } = store.readLedger();
  const closure = closureOf(items[id]);
  if (!closure) throw new Error(`${id} は開いたカードにも実行台帳にも無い (git log -S'${id}' -- .claude/todo で探す)`);
  console.log(JSON.stringify({ id, ...closure, ...(closure.state === 'merged' ? { finalId: resolveMergedId(id, items) } : {}) }, null, 2));
  return 0;
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      ...Object.fromEntries(STRING_OPTIONS.map((name) => [name, { type: 'string' }])),
      'gate-pass': { type: 'boolean' }, critical: { type: 'boolean', default: false }, 'dry-run': { type: 'boolean', default: false },
    },
  });
  const [command, arg] = positionals;
  const store = createStore();
  if (command === 'show' && arg) return show(store, arg);
  if (command === 'search' && arg) {
    for (const c of store.readCards().filter((x) => `${x.id} ${x.title}\n${x.body}`.includes(arg))) {
      console.log(`${c.id}\t${c.source} L${c.line}\t${c.title}`);
    }
    return 0;
  }
  if (command === 'file') {
    const draft = draftOf(values);
    const decision = store.fileOne(draft, {
      newBecause: values['new-because'], reopenBecause: values['reopen-because'], dryRun: values['dry-run'],
    });
    if (decision.action !== 'file') {
      console.error(explain(decision, draft.id));
      return HELD_EXIT;
    }
    console.log(`${values['dry-run'] ? '[dry-run] 起票できる' : '起票した'}: ${draft.id}${decision.recurrence ? ' (再発)' : ''}`);
    return 0;
  }
  if (command === 'observe') {
    need(values, ['id', 'note']);
    console.log(store.observe(values.id, values.note) ? `追記した: ${values.id}` : `同じ観測が既にある: ${values.id}`);
    return 0;
  }
  if (command === 'update') {
    need(values, ['id', 'reason']);
    const { to } = store.update(values.id, changeOf(values), values.reason);
    console.log(`変えた: ${to.id} (${to.source}・期日 ${to.due ?? 'なし'}・待ち ${to.waits.join('/') || 'なし'}${to.wip ? '・進行中' : ''})`);
    return 0;
  }
  if (command === 'merge') {
    need(values, ['id', 'into', 'reason']);
    store.merge(values.id, values.into, values);
    console.log(`統合した: ${values.id} → ${values.into}`);
    return 0;
  }
  if (command === 'drop') {
    need(values, ['id', 'reason', 'reopen-when']);
    store.drop(values.id, { ...values, reopenWhen: values['reopen-when'] });
    console.log(`見送った: ${values.id}`);
    return 0;
  }
  if (command === 'done') {
    need(values, ['id', 'class', 'gate-commands', 'evidence']);
    store.locate(values.id);
    process.argv.push('--outcome', 'completed');
    recordOutcome(); // gate の証拠が無ければここで exit 1
    store.removeCompleted(values.id);
    console.log(`完了として閉じた: ${values.id}`);
    return 0;
  }
  throw new Error('サブコマンドは show / search / file / observe / update / merge / drop / done');
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`[backlog] ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
}
