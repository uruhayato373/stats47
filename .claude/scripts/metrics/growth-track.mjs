import { mkdirSync, readFileSync, renameSync, rmdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { datasetPath } from '../../../config/datasets.mjs';
import { labels, progress, readGrowthBoard, TARGET } from '../../../packages/ops/src/metrics/growth-track.mjs';
import { jstDateOf, addDays } from '../../../packages/ops/src/metrics/periods.mjs';

const root = resolve(fileURLToPath(import.meta.url), '../../../..');
const string = { type: 'string' };
const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    id: string,
    phase: string,
    owner: string,
    state: string,
    evidence: string,
    decision: string,
    next: string,
    due: string,
    date: string,
    json: { type: 'boolean' },
    all: { type: 'boolean' },
    'dry-run': { type: 'boolean' },
  },
});
const command = positionals[0] ?? 'status';
const today = jstDateOf();
function write(id, data) {
  const file = join(root, datasetPath(id));
  if (opt['dry-run']) return;
  const tmp = file + '.' + process.pid + '.tmp';
  writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  renameSync(tmp, file);
}
function run() {
  const board = readGrowthBoard(root, today);
  const { items, targets, snapshot: s, history } = board;
  const all = [...items, ...targets];
  const item = all.find((x) => x.id === opt.id);
  if (opt.id && !item) throw Error('対象不明 ' + opt.id);
  if (command !== 'sprint' && (opt.phase || opt.owner)) throw Error('--phase と --owner は sprint 用');
  if (command === 'sprint') {
    if (opt.id) throw Error('個別の詳細は status --id を使用');
    const phases = board.phases
      .map((p, i) => ({ ...p, phase: String(i + 1) }))
      .filter((p) => !opt.phase || p.phase === opt.phase);
    if (!phases.length) throw Error('工程は 1〜5');
    if (opt.owner && !all.some((r) => r.owner === opt.owner)) throw Error('担当不明 ' + opt.owner);
    const report = phases.map((p) => {
      const rows = all.filter((r) => r.phase === p.phase && (!opt.owner || r.owner === opt.owner));
      const counts = {};
      for (const r of rows) counts[r.state] = (counts[r.state] ?? 0) + 1;
      return {
        ...p,
        actions: rows.filter((r) => r.id.startsWith('A')).length,
        urls: rows.filter((r) => r.id.startsWith('U')).length,
        counts,
        overdue: rows.filter((r) => r.overdue).length,
        rows,
      };
    });
    if (opt.json) return console.log(JSON.stringify(report));
    console.log(today, '年末実行計画', '期限', board.phases.at(-1).due, s.week, s.warnings.join('・'));
    for (const p of report) {
      console.log(
        p.phase,
        p.due,
        p.title,
        '施策',
        p.actions,
        'URL',
        p.urls,
        '超過',
        p.overdue,
        Object.entries(p.counts)
          .map(([k, v]) => labels[k] + v)
          .join(' ')
      );
      if (opt.phase || opt.owner) {
        const groups = new Map();
        for (const r of p.rows) {
          const key = r.owner + ' ' + labels[r.state] + ' ' + (r.due ?? '判定済');
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(r.id);
        }
        console.log('  ' + p.gate);
        for (const [key, ids] of groups) console.log('  ' + key, ids.join(' '));
      }
    }
    return;
  }
  if (command === 'prompt') {
    if (!item) throw Error('--id が必要');
    const goal = item.next ?? item.plan ?? item.groups;
    const scope = item.url ?? item.title;
    console.log(
      [
        '<task>',
        '  <goal>' + item.id + ' ' + (item.done ? '既存の判定を照合する' : goal) + '</goal>',
        '  <scope>' +
          item.owner +
          ' が ' +
          scope +
          ' の1件を担当。年内の実装期限は ' +
          board.phases.at(-1).due +
          '。効果の観測日は別管理。担当外は親へ返す。</scope>',
        '  <sources>' +
          item.task +
          '、npm run -s growth:track -- --id ' +
          item.id +
          '、保存済みの最新週。原票と公開版を先に照合。</sources>',
        '  <done_when>' +
          (item.kpi ?? '対象URLの検索・国内PV・回遊') +
          ' の根拠と未確認点を記録。' +
          (item.stop ?? '欠測は不明とする') +
          '。' +
          (item.due ? '次回確認 ' + item.due : '完了済みの再実行はしない') +
          '</done_when>',
        '  <authorization>担当の範囲内でローカル検証まで。本番反映、R2書込、広告変更、外部投稿は含めない。</authorization>',
        '</task>',
        '<output_format>担当の出力契約に沿い、根拠・結果・停止理由・次の確認日を簡潔に返す。親が原票と判断履歴へ一度だけ記録する。</output_format>',
      ].join('\n')
    );
    return;
  }
  if (command === 'record') {
    if (!item || !opt.state) throw Error('--id と --state を指定');
    const event = {
      id: opt.id,
      date: opt.date ?? today,
      state: opt.state,
      evidence: opt.evidence?.trim(),
      decision: opt.decision?.trim(),
      next: opt.next?.trim() ?? null,
      due: opt.due ?? null,
    };
    if (JSON.stringify(item.entries.at(-1)) === JSON.stringify(event)) return console.log('記録済み', item.id);
    const info = progress([...item.entries, event], today);
    if (info.milestone && event.state !== 'blocked' && event.due > info.milestone && info.milestone >= event.date)
      throw Error('次の検証日までに確認 ' + info.milestone);
    const ledger = JSON.parse(readFileSync(join(root, datasetPath('business.growth')), 'utf8'));
    ledger.events.push(event);
    write('business.growth', ledger);
    console.log(opt['dry-run'] ? '確認のみ' : '追記', event, info.milestone ?? '');
    return;
  }
  if (command === 'snapshot') {
    // 同日中の再検査は最後の集計にまとめる。個々の判断は growth.json の events にすべて残す。
    const rows = [...history.filter((entry) => entry.date !== today), s];
    if (JSON.stringify(history) !== JSON.stringify(rows)) write('business.growth-weekly', rows);
  } else if (command !== 'status') throw Error('status / sprint / prompt / record / snapshot');
  if (opt.json || item) return console.log(JSON.stringify(item ?? board, null, 2));
  const order = (a, b) =>
    a.due.localeCompare(b.due) || (a.priority ?? 'U').localeCompare(b.priority ?? 'U') || a.id.localeCompare(b.id);
  const open = all.filter((x) => !x.done).sort(order);
  console.log(
    s.date,
    s.week,
    '28日 〜' + s.end,
    '収益',
    s.earnings ?? '不明',
    '円 /',
    TARGET,
    '円  国内PV',
    s.pv ?? '不明',
    '訪問',
    s.sessions ?? '不明',
    '千PV当たり',
    s.adYield ?? '不明',
    '円'
  );
  console.log('検索 〜' + s.searchEnd, s.clicks ?? '不明', 'クリック', s.warnings.join('・'));
  console.log(
    items.length,
    '施策　検証済',
    s.reviewed,
    '見送り',
    s.stopped,
    '/ URL 照合済',
    targets.filter((t) => t.done).length,
    '/',
    targets.length,
    '期限超過',
    s.overdue.length,
    '7日以内を含む',
    open.filter((x) => x.upcoming).length
  );
  for (const x of opt.all ? open : open.slice(0, 10))
    console.log(x.due, x.id, labels[x.state], x.title ?? x.url, x.next ?? x.plan ?? x.groups, x.task ?? '');
  console.log(
    '全件 --all / 詳細 --id A01 / 記録 record --id A01 --state working --decision 判断 --evidence 根拠 --next 次の作業 --due',
    addDays(today, 7)
  );
}
try {
  if (positionals.length > 1) throw Error('サブコマンドを1つ指定');
  if (['status', 'prompt', 'sprint'].includes(command)) run();
  else {
    const lock = join(root, '.local', 'growth-track.lock');
    mkdirSync(join(root, '.local'), { recursive: true });
    mkdirSync(lock);
    try {
      run();
    } finally {
      rmdirSync(lock);
    }
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
