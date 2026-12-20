// ログインなし。台帳を変更せず、週次の自動投稿が読まない一時領域だけに書き出す。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { datasetPath } from '../../../config/datasets.mjs';
import { pilotSlots, verifyBytes } from '../../../packages/ops/src/sns/lib/pilot.cjs';
import { driveAbsolutePath, resolveDriveRoot } from '../../../packages/ops/src/sns/sns-drive-assets.mjs';
import { selectDueEntry } from '../../../packages/ops/src/sns/instagram-post-from-schedule.cjs';
import { parsePostedLog } from '../../../packages/ops/src/sns/ig-ledger-core.cjs';
import { loadAll } from '../../../packages/ops/src/sns/sns-posts-store.cjs';

import { approvedShopping, shoppingSlots } from '../../../packages/ops/src/sns/lib/shopping-reels.cjs';
const food = process.argv.slice(2).includes('--food');
const args = process.argv.slice(2).filter(a=>a!=='--food');
if (args.length && (args.length !== 1 || args[0] !== '--prepare'))
  throw Error('指定できる引数は --prepare のみ');
const ledger = JSON.parse(fs.readFileSync(datasetPath('sns.experiments')));
const slots = food ? (args.length ? approvedShopping : shoppingSlots)(ledger,loadAll()) : pilotSlots(ledger.trials, loadAll());
const posted = new Set(
  parsePostedLog(fs.readFileSync(datasetPath('sns.ig-posted-log'), 'utf8')).map(
    (p) => p.date + '|' + p.content_key
  )
);
const reels = [];
for (const { post, asset, proposedAt, profileLabel, url, entry, videoPath } of slots) {
  let source = asset.source;
  if (entry && !fs.existsSync(source)) source = driveAbsolutePath(await resolveDriveRoot(), asset.drive_path);
  const bytes = fs.existsSync(source) ? fs.readFileSync(source) : null;
  if (bytes) verifyBytes(asset, bytes);
  else if (entry) throw Error('リール保全元が見つかりません #' + post.id);
  console.log(
    `#${post.id} ${post.status} ${proposedAt} ${bytes ? 'SHA-256一致' : 'X保全台帳のみ・ローカル期限切れ'}`
  );
  console.log(profileLabel ?? '本文リンク', url);
  if (food && post.approval?.state !== 'approved') continue;
  if (!entry || post.status === 'posted') continue;
  const { next } = selectDueEntry([entry], { today: entry.date, nowTime: entry.time, posted });
  if (!next || post.posted_at || post.external_id || post.post_url)
    throw Error('投稿済み記録を確認 #' + post.id);
  if (Date.now() >= Date.parse(proposedAt))
    throw Error('予定時刻を過ぎています。自動繰り越し不可 #' + post.id);
  reels.push({ entry, videoPath, bytes });
}
if (args.length && reels.length) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stats47-pilot-'));
  try {
    for (const { videoPath, bytes } of reels) {
      const file = path.join(dir, videoPath);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, bytes, { flag: 'wx' });
    }
    fs.writeFileSync(
      path.join(dir, 'preview.json'),
      JSON.stringify(
        reels.map((r) => r.entry),
        null,
        2
      ) + '\n'
    );
    console.log('一時出力', dir);
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
}
console.log('ローカル照合のみ。認証・計測・プロフィール実機確認・アップロード・予約・投稿は行いません。');
