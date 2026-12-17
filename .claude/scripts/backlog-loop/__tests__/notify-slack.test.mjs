/** Slack の送信の契約。fetch を差し替え、実際には送らない */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { deliver, readSent, withStoredWebhooks } from '../notify-slack.mjs';

const URL_OK = 'https://hooks.slack.com/services/T/B/x';
const NOTE = { kind: 'weekly', keys: ['weekly:2026-W50'], text: '報告' };
const wait = async () => {};
const replies = (...statuses) => {
  const calls = [];
  return { calls, fetchImpl: async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    const s = statuses[Math.min(calls.length, statuses.length) - 1];
    if (s === 'throw') throw new TypeError(`fetch failed ${url}`);
    return { ok: s === 200, status: s };
  } };
};

test('webhook が未設定なら送らず、失敗にもしない', async () => {
  const { calls, fetchImpl } = replies(200);
  const r = await deliver([NOTE], { env: {}, fetchImpl, wait });
  assert.deepEqual([r.skipped.length, r.failed.length, r.keys.length, calls.length], [1, 0, 0, 0]);
});

test('webhook は環境変数を先に使い、無い種類だけをキーチェーンから補う。未登録なら補わない', () => {
  const asked = [];
  const read = (name) => { asked.push(name); return name === 'slack-incidents' ? { user: 'webhook', password: URL_OK } : null; };
  const env = withStoredWebhooks({ SLACK_WEBHOOK_WEEKLY: 'set' }, read);
  assert.deepEqual([env.SLACK_WEBHOOK_INCIDENTS, env.SLACK_WEBHOOK_WEEKLY, env.SLACK_WEBHOOK_DECISIONS], [URL_OK, 'set', undefined]);
  assert.deepEqual(asked.sort(), ['slack-decisions', 'slack-incidents']);
});

test('混雑と通信の失敗はやり直し、送れたときだけキーを残す', async () => {
  const ok = replies(429, 'throw', 200);
  assert.deepEqual((await deliver([NOTE], { env: { SLACK_WEBHOOK_WEEKLY: URL_OK }, fetchImpl: ok.fetchImpl, wait })).keys, NOTE.keys);
  assert.equal(ok.calls.length, 3);
  assert.deepEqual(ok.calls[0].body, { text: '報告' });

  const down = replies(500);
  const r = await deliver([NOTE], { env: { SLACK_WEBHOOK_WEEKLY: URL_OK }, fetchImpl: down.fetchImpl, wait });
  assert.deepEqual([r.keys.length, r.failed.length, down.calls.length], [0, 1, 3]);
});

test('設定の誤りはやり直さず、webhook の値を表示に出さない', async () => {
  const gone = replies(404);
  const r = await deliver([NOTE], { env: { SLACK_WEBHOOK_WEEKLY: URL_OK }, fetchImpl: gone.fetchImpl, wait });
  assert.equal(gone.calls.length, 1);
  const thrown = await deliver([NOTE], { env: { SLACK_WEBHOOK_WEEKLY: URL_OK }, fetchImpl: replies('throw').fetchImpl, wait });
  const other = replies(200);
  const elsewhere = await deliver([NOTE], { env: { SLACK_WEBHOOK_WEEKLY: 'https://evil.example/x' }, fetchImpl: other.fetchImpl, wait });
  assert.equal(other.calls.length, 0, 'Slack 以外の宛先へは送らない');
  for (const x of [r, thrown, elsewhere]) assert.doesNotMatch(JSON.stringify(x), /services|evil/);
});

test('送信済みの記録が無い・壊れているときは空として扱う', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'slack-sent-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'sent.json');
  assert.deepEqual(readSent(file), []);
  fs.writeFileSync(file, '{');
  assert.deepEqual(readSent(file), []);
});

test('2通目が失敗しても1通目のキーは成功直後に保存される', async () => {
  const { fetchImpl } = replies(200, 500);
  const saved = [];
  const result = await deliver([NOTE, { ...NOTE, keys: ['retry'] }], {
    env: { SLACK_WEBHOOK_WEEKLY: URL_OK }, fetchImpl, wait,
    onSent: (keys) => saved.push(...keys),
  });
  assert.deepEqual(result.keys, NOTE.keys);
  assert.deepEqual(saved, NOTE.keys);
  assert.equal(result.failed.length, 1);
});
