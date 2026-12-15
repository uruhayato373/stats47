import assert from 'node:assert/strict';
import test from 'node:test';
import { RANKING_R2_PREFIX } from '../../../../r2-storage/mirror/r2-keys.mjs';
import { compareSitePublication } from '../lib/site-card-resync.mjs';

const dir = `${RANKING_R2_PREFIX}/population/ogp`;
const key = `${dir}/ogp.png`;
const publication = { manifestKey: `${dir}/generation.json`, imageKey: key, sha256: 'a'.repeat(64), url: `https://storage.example/${key}`, runUrl: 'https://example/run/1' };
const manifest = (asset = {}, top = {}) => Buffer.from(JSON.stringify({
  kind: 'stats47-image-generation', schemaVersion: 1, fingerprint: 'f'.repeat(64), generatedAt: '2026-12-12T00:00:00.000Z',
  assets: [{ key: `${dir}/background.jpg`, variant: 'background' }, { key, variant: 'ogp', sha256: 'b'.repeat(64), width: 1200, height: 630, ...asset }], ...top,
}));

test('配信中の画像が台帳と同じなら書き換えない', () => {
  assert.deepEqual(compareSitePublication(publication, manifest({ sha256: publication.sha256 })), { changed: false });
});
test('作り直された画像は新しい SHA の記録になり、確かめていない run の URL を引き継がない', () => {
  const result = compareSitePublication(publication, manifest());
  assert.equal(result.changed, true);
  assert.equal(result.record.sha256, 'b'.repeat(64));
  assert.equal(result.record.source, 'live-manifest');
  assert.equal(result.record.generatedAt, '2026-12-12T00:00:00.000Z');
  assert.match(result.record.manifestSha256, /^[a-f0-9]{64}$/);
  assert.equal('runUrl' in result.record, false);
});
test('別の記録・別の画像・寸法違いを台帳へ入れない', () => {
  assert.throws(() => compareSitePublication(publication, manifest({}, { kind: 'other' })));
  assert.throws(() => compareSitePublication(publication, manifest({}, { schemaVersion: 2 })));
  assert.throws(() => compareSitePublication(publication, manifest({ key: `${RANKING_R2_PREFIX}/other/ogp/ogp.png` })), /key changed/);
  assert.throws(() => compareSitePublication(publication, manifest({ variant: 'thumb' })), /no ogp/);
  assert.throws(() => compareSitePublication(publication, manifest({ height: 628 })));
  assert.throws(() => compareSitePublication(publication, manifest({ sha256: 'x' })));
});
