// 限定リール (既定は1198・1200、--foodは承認済みの追加分) の予約の関門。引数なしは条件の表示だけで、何も書かない。
//   --link-checked  オーナーがアプリの実機で対象のリンクを確かめた、と台帳に記録する (本人の確認の後にだけ使う)
//   --book          予約表へ足す行を表示する。--apply を付けたときだけ予約表と投稿台帳を書く
// 投稿はしない。投稿するのは post-instagram-scheduled.yml (当日の予約時刻以降) だけ。
import fs from 'node:fs';
import path from 'node:path';
import { datasetDir, datasetPath } from '../../../config/datasets.mjs';
import { pilotSlots, reelGate, reelBookings } from '../../../packages/ops/src/sns/lib/pilot.cjs';
import { checkPilotVideo } from '../../../packages/ops/src/sns/instagram-post-from-schedule.cjs';
import store from '../../../packages/ops/src/sns/sns-posts-store.cjs';
import { isoWeekOf } from '../../../packages/ops/src/metrics/periods.mjs';
import site from '../../../packages/types/mirror/site-config.cjs';

import { approvedShopping, shoppingSlots } from '../../../packages/ops/src/sns/lib/shopping-reels.cjs';
const food = process.argv.slice(2).includes('--food');
const args = process.argv.slice(2).filter(a=>a!=='--food');
const allowed = ['--link-checked', '--book', '--apply'];
if (args.some((a) => !allowed.includes(a)) || (args.includes('--apply') && !args.includes('--book')) || (args.includes('--link-checked') && args.length > 1))
  throw Error('指定できる引数は --link-checked / --book / --book --apply');
const ledgerFile = datasetPath('sns.experiments');
const ledger = JSON.parse(fs.readFileSync(ledgerFile, 'utf8'));
const now = Date.now();

const latest = (dir, file) => {
  if (!fs.existsSync(dir)) return null;
  const name = fs.readdirSync(dir).sort().reverse().find((d) => fs.existsSync(path.join(dir, d, file)));
  return name ? JSON.parse(fs.readFileSync(path.join(dir, name, file), 'utf8')) : null;
};

if (args.includes('--link-checked')) {
  const reels = food ? shoppingSlots(ledger,store.loadAll()).slice(0,1) : pilotSlots(ledger.trials, store.loadAll()).filter((s) => s.entry);
  for (const { url, profileLabel } of reels) {
    const res = await fetch(url, { redirect: 'manual' });
    if (res.status !== 200) throw Error(`「${profileLabel}」の URL が 200 を返しません (${res.status})`);
  }
  const at = new Date(now + 9 * 3600000).toISOString().slice(0, 19) + '+09:00';
  if (food) ledger.shopping.profileCheckedAt = at;
  const ids = new Set(reels.map((s) => s.post.id));
  for (const trial of ledger.trials) for (const v of trial.variants) if (v.pilot && ids.has(v.postIds[0])) v.pilot.profileCheckedAt = at;
  fs.writeFileSync(ledgerFile, JSON.stringify(ledger, null, 2) + '\n');
  console.log(`${reels.length} 本のリンクの実機確認を ${at} として記録しました`);
}

const slots = food ? (args.includes('--book') ? approvedShopping : shoppingSlots)(ledger,store.loadAll()) : pilotSlots(ledger.trials, store.loadAll());
const gate = reelGate({
  slots,
  account: latest(datasetDir('sns.metric-snapshots'), 'account.json'),
  inboundEnd: latest(datasetDir('ga4.snapshots'), 'sns-inbound.meta.json')?.periodEnd ?? null,
  now,
});
for (const i of gate.items) console.log(`${i.ok ? '済' : '未'}  ${i.label}　${i.detail}`);
console.log(gate.ok ? '予約の条件は揃っています' : '予約の条件が揃っていません。予約と投稿はできません');

if (args.includes('--book')) {
  const dir = datasetDir('sns.instagram-schedules');
  const files = fs.readdirSync(dir).filter((f) => /^instagram-w\d+-schedule\.json$/.test(f));
  const existing = files.flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const entries = reelBookings({ slots, gate, existing, now });
  // 公開用の MP4 が承認した動画と同じ中身で公開されていること (無ければここで止まる)
  for (const s of slots.filter((s) => entries.includes(s.entry))) await checkPilotVideo(s, site.R2_PUBLIC_BASE_URL + '/' + s.videoPath);
  for (const entry of entries) {
    const file = path.join(dir, `instagram-w${isoWeekOf(entry.date).slice(-2)}-schedule.json`);
    console.log(`${args.includes('--apply') ? '予約' : '予約の予定 (書いていません)'}  #${entry.post_id} ${entry.date} ${entry.time} ${path.basename(file)}`);
    if (!args.includes('--apply')) continue;
    const rows = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
    fs.writeFileSync(file, JSON.stringify([...rows, entry], null, 2) + '\n');
    store.updateById(entry.post_id, { status: 'scheduled' });
  }
}
