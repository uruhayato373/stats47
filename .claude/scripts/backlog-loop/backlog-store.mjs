/**
 * バックログの台帳 (backlog.md・annual.md) と実行台帳 (ledger.json) の読み書き。起票・統合・見送り・完了の
 * 書き込みはすべてここを通る。選別の規則は packages/ops/src/management/backlog-intake.cjs (純関数) が持つ。
 *
 * 途中で落ちたとき: 実行台帳を先に書き、台帳の行を後で消す。間で落ちると「閉じた記録があるのに行が残る」状態になり、
 * docs:check (DG094) が見つけ、同じコマンドをもう一度打てば続きから終わる。逆の順 (行だけ消えて理由が無い) は起きない。
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const lib = require('../../../packages/ops/src/management/backlog-lib.cjs');
const intake = require('../../../packages/ops/src/management/backlog-intake.cjs');
const { withFileLock, writeFileAtomic } = require('../../../packages/ops/src/management/file-lock.cjs');
const { emptyLedger, normalizeLedger, recordResolution, serializeLedger } = require('./ledger-core.cjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const CONFIG_PATH = path.join(ROOT, '.claude/config/docs-governance.json');

export const todayJst = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());

/** テストは root に一時フォルダを渡す (実物の台帳に試し書きをしない) */
export function createStore(root = ROOT) {
  const files = {
    backlog: { path: path.join(root, '.claude/todo/backlog.md'), parse: lib.parseBacklog },
    annual: { path: path.join(root, '.claude/todo/annual.md'), parse: lib.parseAnnual },
  };
  const ledgerPath = path.join(root, '.claude/state/backlog-loop/ledger.json');
  const readText = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');

  function readLedger() {
    if (!fs.existsSync(ledgerPath)) return emptyLedger();
    const { ledger, recovered } = normalizeLedger(JSON.parse(fs.readFileSync(ledgerPath, 'utf8')));
    if (recovered) throw new Error(`実行台帳の形が読めない: ${ledgerPath}`);
    return ledger;
  }

  function readCards() {
    return Object.entries(files).flatMap(([source, f]) => f.parse(readText(f.path)).map((c) => ({ ...c, source })));
  }

  function locate(id) {
    const found = readCards().filter((c) => c.id === id);
    if (found.length !== 1) throw new Error(`${id} の開いたカードが ${found.length} 枚ある`);
    return found[0];
  }

  /** 台帳の本文を読み、変え、書く。ロックの中でだけ呼ぶ */
  function edit(source, change) {
    const file = files[source];
    const before = readText(file.path);
    const after = change(before, file.parse);
    if (after !== before) writeFileAtomic(file.path, after);
    return after !== before;
  }

  const locked = (fn) => withFileLock(files.backlog.path, fn);

  return {
    readCards,
    readLedger,
    locate,

    /** 自動起票。accepted は載せたカード、held は載せなかった理由 */
    fileAuto(drafts, { prefix, maxOpen, today = todayJst(), dryRun = false }) {
      return locked(() => {
        const plan = intake.planIntake(drafts, { cards: readCards(), ledgerItems: readLedger().items, today, prefix, maxOpen });
        if (dryRun || !plan.accepted.length) return { ...plan, inserted: [] };
        let inserted = [];
        edit('backlog', (text) => {
          const result = intake.insertCards(text, plan.accepted);
          inserted = result.inserted;
          return result.text;
        });
        return { ...plan, inserted };
      });
    },

    /** セッションの起票 1 枚。似たカードがあれば載せずに返す */
    fileOne(draft, { today = todayJst(), newBecause = null, reopenBecause = null, dryRun = false } = {}) {
      return locked(() => {
        const decision = intake.decideIntake(draft, {
          cards: readCards(), ledgerItems: readLedger().items, today, interactive: true, newBecause, reopenBecause,
        });
        if (decision.action !== 'file' || dryRun) return decision;
        const extra = [
          ...(decision.recurrence ? [intake.recurrenceLine(decision.previous, today) + (reopenBecause ? `。再開の理由: ${reopenBecause}` : '')] : []),
          ...(newBecause ? [`- **似たカードとの違い** ${newBecause}`] : []),
        ];
        const markdown = [draft.markdown, ...extra].join('\n');
        edit('backlog', (text) => {
          const result = intake.insertCards(text, [{ ...draft, markdown }]);
          if (!result.inserted.length) throw new Error(`${draft.id}: 差し込む tier の見出しが無い (${draft.tier})`);
          return result.text;
        });
        return decision;
      });
    },

    /** 既存のカードへ観測を 1 行足す。同じ行は二重に足さない */
    observe(id, note, today = todayJst()) {
      return locked(() => edit(locate(id).source, (text, parse) => intake.appendLine(text, id, `- **観測 (${today})** ${note}`, parse)));
    },

    /**
     * 優先段・期日・進行中・待ちを変える。理由が要る。置き場 (backlog / annual) は待ちの理由から決まる。
     * 2 つの台帳をまたぐときは移す先を先に書く。間で落ちても消えず、二重の ID を検査が見つける。
     */
    update(id, change, reason, today = todayJst()) {
      return locked(() => {
        const texts = { backlog: readText(files.backlog.path), annual: readText(files.annual.path) };
        const from = locate(id);
        const next = intake.updateCard(texts, id, change, `- **変更 (${today})** ${reason}`);
        const order = from.source === 'backlog' ? ['annual', 'backlog'] : ['backlog', 'annual'];
        for (const source of order) if (next[source] !== texts[source]) writeFileAtomic(files[source].path, next[source]);
        return { from, to: locate(id) };
      });
    },

    /** 統合: 旧 ID の行き先を実行台帳と親カードの両方に残し、旧カードを消す */
    merge(id, into, { reason, evidence, at = new Date().toISOString() }) {
      return locked(() => {
        const parent = locate(into);
        const child = readCards().find((c) => c.id === id);
        const ledger = readLedger();
        const already = ledger.items[id]?.status === 'merged' && ledger.items[id].resolution?.into === into;
        if (!child && !already) throw new Error(`${id} の開いたカードが無い`);
        if (child) {
          withFileLock(ledgerPath, () =>
            writeFileAtomic(ledgerPath, serializeLedger(recordResolution(readLedger(), {
              id, state: 'merged', into, reason, evidence, at, filed: child.filed, title: child.title,
            }))));
        }
        // 旧カードが引き受けていた ID も親へ移す (行き先の鎖を 1 段に保つ)
        const marker = '- **統合対象** ';
        const inherited = child?.body.split('\n').filter((l) => l.startsWith(marker)).flatMap((l) => l.slice(marker.length).trim().split(/\s+/)) ?? [];
        if (child) edit(child.source, (text, parse) => intake.removeCard(text, id, parse));
        edit(parent.source, (text, parse) => intake.adoptId(text, into, [id, ...inherited], parse));
      });
    },

    /** 見送り: 理由と再検討の条件を残してカードを消す */
    drop(id, { reason, reopenWhen, evidence, at = new Date().toISOString() }) {
      return locked(() => {
        const card = locate(id);
        withFileLock(ledgerPath, () =>
          writeFileAtomic(ledgerPath, serializeLedger(recordResolution(readLedger(), {
            id, state: 'dropped', reason, reopenWhen, evidence, at, filed: card.filed, title: card.title,
          }))));
        edit(card.source, (text, parse) => intake.removeCard(text, id, parse));
      });
    },

    /** 完了の記録がある行を消す。記録は record-backlog-outcome.mjs (gate の証拠が要る) が先に書く */
    removeCompleted(id) {
      return locked(() => {
        if (readLedger().items[id]?.status !== 'completed') throw new Error(`${id}: 実行台帳に完了の記録が無いので消さない`);
        const card = locate(id);
        return edit(card.source, (text, parse) => intake.removeCard(text, id, parse));
      });
    },
  };
}

/** 検出元ごとの同時に開く枚数。docs-governance.json の todo.intake.maxOpen */
export function maxOpenFor(prefix) {
  const limit = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')).todo?.intake?.maxOpen?.[prefix];
  if (!Number.isInteger(limit) || limit < 1) throw new Error(`docs-governance.json の todo.intake.maxOpen.${prefix} が無い`);
  return limit;
}

/** 載せなかった検出を 1 行ずつ説明する (黙って捨てない) */
export function describeHeld(held) {
  const label = { exists: '開いている', adopted: '統合先が開いている', dropped: '見送り済み', 'over-limit': '枚数の上限' };
  return held.map((h) => `  - ${h.id}: ${label[h.action] ?? h.action}${h.into && h.into !== h.id ? ` (${h.into})` : ''}${h.reason ? `。${h.reason}` : ''}`);
}
