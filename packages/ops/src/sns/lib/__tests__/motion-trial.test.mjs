import assert from 'node:assert/strict';
import { test } from 'node:test';
import motion from '../motion-trial.cjs';
import pilot from '../pilot.cjs';

const { isMotion, motionSlot } = motion;
const { matchReel, scheduledReel } = pilot;

const sha = 'a'.repeat(64);
const row = {
  id: 9001, platform: 'instagram', post_type: 'reel', domain: 'buzz-map', content_key: 'motion-flood', status: 'scheduled',
  caption: 'プロフィールのリンク「統計で見る都道府県」から', scheduled_at: '2027-01-04T08:00:00.000Z',
  approval: { state: 'approved', by: 'owner' }, planning: { batch: '2027-01-04' },
  assets: [{ role: 'video', state: 'archived', mime: 'video/mp4', sha256: sha }],
};
const slot = motionSlot(row);

test('動画は reels、画像は image として、承認した素材のハッシュ入りの場所から配信する', () => {
  assert.deepEqual(slot.entry, { date: '2027-01-04', time: '17:00', type: 'reels', domain: 'buzz-map', content_key: 'motion-flood', post_id: 9001 });
  assert.equal(slot.videoPath, `sns/buzz-map/motion-flood/instagram/9001-${sha}.mp4`);
  const image = motionSlot({ ...row, post_type: 'original', scheduled_at: '2027-01-17T01:00:00.000Z', assets: [{ ...row.assets[0], mime: 'image/png' }] });
  assert.equal(image.entry.type, 'image');
  assert.equal(image.entry.time, '10:00');
  assert.ok(image.videoPath.endsWith('.png'));
});

test('未承認・期間外・枠外の時刻・素材の種類違いは配信しない', () => {
  for (const patch of [
    { approval: { state: 'pending' } },
    { scheduled_at: '2026-12-28T08:00:00.000Z' },
    { scheduled_at: '2027-01-18T01:00:00.000Z' },
    { scheduled_at: '2027-01-04T10:03:00.000Z' },
    { assets: [{ ...row.assets[0], mime: 'image/png' }] },
    { assets: [] },
    { platform: 'x' },
    { deleted_at: '2027-01-01' },
  ]) assert.throws(() => motionSlot({ ...row, ...patch }), JSON.stringify(patch));
  assert.equal(isMotion({ content_key: 'motion-flood' }), false);
});

test('79作品は 1/25〜3/5 だけ配信し、別の回の期間や名前では通さない', () => {
  const r = { ...row, content_key: 'format-receipt-13000', planning: { batch: '2027-01-18' } };
  for (const at of ['2027-01-25T01:00:00.000Z', '2027-03-05T01:00:00.000Z']) assert.equal(motionSlot({ ...r, scheduled_at: at }).post.id, 9001);
  for (const patch of [
    { scheduled_at: '2027-01-24T08:00:00.000Z' },
    { scheduled_at: '2027-03-06T01:00:00.000Z' },
    { content_key: 'motion-flood', scheduled_at: '2027-01-25T01:00:00.000Z' },
    { planning: { batch: '2027-01-04' }, scheduled_at: '2027-01-25T01:00:00.000Z' },
    { planning: { batch: '2027-02-01' }, scheduled_at: '2027-01-25T01:00:00.000Z' },
  ]) assert.throws(() => motionSlot({ ...r, ...patch }), JSON.stringify(patch));
});

test('高校卒業後の47作品は 3/6〜4/21 だけ配信し、未予約の年代の流れは通さない', () => {
  const r = { ...row, content_key: 'motion-paths-05', planning: { batch: '2027-02-27' } };
  for (const at of ['2027-03-06T01:00:00.000Z', '2027-04-21T01:00:00.000Z']) assert.equal(motionSlot({ ...r, scheduled_at: at }).post.id, 9001);
  for (const patch of [
    { scheduled_at: '2027-03-05T01:00:00.000Z' },
    { scheduled_at: '2027-04-22T01:00:00.000Z' },
    { content_key: 'motion-ages-05', scheduled_at: '2027-03-06T01:00:00.000Z' },
    { planning: { batch: '2027-01-04' }, scheduled_at: '2027-03-06T01:00:00.000Z' },
  ]) assert.throws(() => motionSlot({ ...r, ...patch }), JSON.stringify(patch));
});

test('予約時刻を過ぎた当日の自動実行だけが通る (18:48 に早く動いても夜枠を出せる)', () => {
  const at = (t) => Date.parse(t);
  assert.equal(scheduledReel([slot], slot.entry, at('2027-01-04T18:48:00+09:00')).post.id, 9001);
  assert.throws(() => scheduledReel([slot], slot.entry, at('2027-01-04T16:59:00+09:00')));
  assert.throws(() => scheduledReel([slot], slot.entry, at('2027-01-05T00:01:00+09:00')));
  assert.throws(() => matchReel([slot], { ...slot.entry, time: '10:00' }));
});
