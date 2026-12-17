import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assetPath,
  assertTarget,
  assertPreserved,
  assertProduction,
  sha256,
  uploadInBrowser,
  coverOperationVersion,
  findCoverOperation,
  assertPublicCoverPixels,
  assertNoLocalizedChange,
  comparePublicCover,
  publishedRevisionAfterArchive,
  coverReviewToken,
  resolveCoverReview,
} from '../lib/cover-update.mjs';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { currentUrlname, assertAccount } from '../lib/note-session.mjs';

test('browser-authenticated account remains usable when the separate request transport cannot connect', async () => {
  const requests = [];
  let account = 'stats47';
  const ctx = { pages: () => [{ url: () => 'https://note.com/settings/account', evaluate: async (fn) =>
    new Function('fetch', 'location', `return (${fn.toString()})()`)(async (url, options) => {
      requests.push({ url, options });
      return { ok: true, json: async () => ({ data: { urlname: account } }) };
    }, { origin: 'https://note.com' }) }], request: { get: () => { throw Error('separate transport unavailable'); } } };
  assert.equal(await assertAccount(ctx), 'stats47');
  assert.deepEqual(requests[0], { url: '/api/v2/current_user', options: { credentials: 'include' } });
  account = 'dobokunote';
  await assert.rejects(assertAccount(ctx), /別アカウント/);
  account = null;
  assert.equal(await currentUrlname(ctx), null);
  await assert.rejects(assertAccount(ctx), /未ログイン/);
});

test('batch identity keeps already delivered revisions when resuming a partial publication', () => {
  const scope = [{ key: 'a-kakei-aichi', sha256: 'first' }, { key: 'a-kakei-akita', sha256: 'second' }];
  assert.equal(coverOperationVersion(scope), coverOperationVersion([...scope].reverse()));
  assert.notEqual(coverOperationVersion(scope), coverOperationVersion(scope.slice(1)));
  assert.notEqual(coverOperationVersion(scope), coverOperationVersion([{ ...scope[0], sha256: 'replaced' }, scope[1]]));
});
test('changing the selected batch cannot hide an uncertain cover upload', () => {
  const article = { key: 'a-kakei-aichi', sha256: 'reviewed' };
  const operation = { key: article.key, sourceSha256: article.sha256, status: 'uploading' };
  const journal = { account: 'stats47', articles: [operation] };
  assert.equal(findCoverOperation([journal], article), operation);
  assert.equal(findCoverOperation([journal], { ...article, sha256: 'different' }), operation);
  assert.equal(findCoverOperation([{ ...journal, articles: [{ ...operation, status: 'verified' }] }], { ...article, sha256: 'different' }), null);
  assert.throws(() => findCoverOperation([{ ...journal, account: 'dobokunote' }], article), /account/);
  assert.throws(() => findCoverOperation([journal, journal], article), /multiple/);
});
test('a failed upload is released only by a superseded record that names its inspection and replacement', () => {
  const article = { key: '05-pandas-duckdb-derived-metrics', sha256: 'palette-v2' };
  const failed = { key: article.key, sourceSha256: 'rgba-v1', status: 'uploaded' };
  const journal = (operation) => ({ account: 'stats47', articles: [operation] });
  assert.equal(findCoverOperation([journal(failed)], article), failed);
  assert.equal(findCoverOperation([journal({ ...failed, status: 'superseded' })], article)?.status, 'superseded');
  assert.equal(findCoverOperation([journal({ ...failed, status: 'superseded', supersededBy: 'palette-v2' })], article)?.status, 'superseded');
  assert.equal(findCoverOperation([journal({ ...failed, status: 'superseded', supersededBy: 'palette-v2',
    inspection: 'live colours inverted by note quantisation; replaced by palette PNG' })], article), null);
});
const note = {
  id: 123,
  key: 'nabc',
  user_id: 1,
  user: { urlname: 'stats47' },
  status: 'published',
  type: 'TextNote',
  name: 'Test',
  body: 'Published preview',
  separator: 5,
  price: 500,
  hashtag_notes: [{ id: 1, created_at: 't', hashtag: { name: '#統計' } }, { id: 2, created_at: 't', hashtag: { name: '#家計' } }],
  has_draft: false,
};
const article = { noteId: 'nabc', noteUrl: 'https://note.com/stats47/n/nabc' };
test('wrong account or target cannot receive a cover', () => {
  assert.doesNotThrow(() => assertTarget(note, article));
  for (const changed of [
    { ...note, user: { urlname: 'dobokunote' } },
    { ...note, key: 'ndef' },
    { ...note, status: 'draft' },
    { ...note, id: null },
  ])
    assert.throws(() => assertTarget(changed, article), /identity/);
});
test('cover may change; article body, title, price, paid boundary and tags must be preserved', () => {
  assert.doesNotThrow(() =>
    assertPreserved(note, {
      ...note,
      eyecatch: 'https://assets.st-note.com/new.png',
      like_count: 10,
    })
  );
  for (const field of [
    'name',
    'body',
    'price',
    'separator',
    'hashtag_notes',
    'publish_at',
    'is_pinned',
  ])
    assert.throws(
      () => assertPreserved(note, { ...note, [field]: 'changed' }),
      new RegExp(field)
    );
});
test('tags compare as a set of names: note reorders tags created in the same second', () => {
  const reordered = { ...note, hashtag_notes: [{ id: 9, created_at: 'u', hashtag: { name: '#家計' } }, { id: 8, created_at: 'u', hashtag: { name: '#統計' } }] };
  assert.doesNotThrow(() => assertPreserved(note, reordered));
  const replaced = { ...note, hashtag_notes: [{ id: 1, created_at: 't', hashtag: { name: '#統計' } }, { id: 3, created_at: 't', hashtag: { name: '#毎日note' } }] };
  assert.throws(() => assertPreserved(note, replaced), /hashtag_notes/);
  assert.throws(() => assertPreserved(note, { ...note, hashtag_notes: note.hashtag_notes.slice(0, 1) }), /hashtag_notes/);
});
test('hashes preserve evidence without storing public or paid body text', () => {
  const fingerprint = assertPreserved(note, note);
  assert.match(fingerprint.body, /^[0-9a-f]{64}$/);
  assert.equal(JSON.stringify(fingerprint).includes(note.body), false);
});
test('changed pixels or missing visual review reject a production image', () => {
  const bytes = Buffer.from('image');
  const a = {
    action: 'create',
    sha256: sha256(bytes),
    quality: { textBounds: 'pass', textOverlap: 'pass', visualReview: 'pass' },
  };
  assert.doesNotThrow(() =>
    assertProduction(a, bytes, { width: 1280, height: 670 })
  );
  assert.throws(
    () =>
      assertProduction(a, Buffer.from('changed'), { width: 1280, height: 670 }),
    /changed_after_review/
  );
  assert.throws(
    () =>
      assertProduction(
        { ...a, quality: { ...a.quality, visualReview: 'pending' } },
        bytes,
        { width: 1280, height: 670 }
      ),
    /visualReview/
  );
  assert.throws(
    () => assertProduction(a, bytes, { width: 1200, height: 630 }),
    /dimensions/
  );
  assert.throws(
    () =>
      assertProduction({ ...a, action: 'keep' }, bytes, {
        width: 1280,
        height: 670,
      }),
    /not_a_change/
  );
});
test('delivery query parameters do not disguise a cover change', () => {
  assert.equal(
    assetPath('https://assets.st-note.com/a.png?width=1280'),
    assetPath('https://assets.st-note.com/a.png?width=640')
  );
  assert.notEqual(
    assetPath('https://assets.st-note.com/a.png'),
    assetPath('https://assets.st-note.com/b.png')
  );
  assert.equal(assetPath(null), null);
});
test('note PNG optimization passes, but a different or locally changed image stops', () => {
  const expected = Buffer.alloc(3000, 100);
  const optimized = Buffer.alloc(3000, 104);
  assert.deepEqual(assertPublicCoverPixels(optimized, expected), {
    meanPixelError: 4,
    largeDeltaFraction: 0,
  });
  assert.throws(() => assertPublicCoverPixels(Buffer.alloc(3000, 180), expected), /public image differs/);
  // A small changed text area is the block gate's job (assertNoLocalizedChange), not the whole-image mean's.
  const changedTextArea = Buffer.from(expected);
  changedTextArea.fill(220, 0, 3 * 10 * 32);
  assert.throws(() => assertNoLocalizedChange(changedTextArea, expected, 10, 100, 3), /block MAE/);
  assert.throws(() => assertPublicCoverPixels(Buffer.alloc(2999), expected), /image channels/);
});
test('a newly published cover links to the adopted revision only when delivery and original agree', async () => {
  const text = (label) => Buffer.from(`<svg width="1280" height="670"><rect width="1280" height="670" fill="#fde68a"/><text x="60" y="360" font-size="220" fill="#1e3a8a">${label}</text></svg>`);
  const adopted = await sharp(text('Tokyo')).png().toBuffer();
  const delivered = await sharp(adopted).png({ palette: true, colours: 64 }).toBuffer();
  const other = await sharp(text('Osaka 47')).png().toBuffer();
  const same = await comparePublicCover(delivered, adopted);
  const different = await comparePublicCover(other, adopted);
  assert.equal(same.matched, true);
  assert.equal(different.matched, false);
  assert.equal(publishedRevisionAfterArchive('archived', 'adopted', same), 'adopted');
  assert.equal(publishedRevisionAfterArchive('archived', 'adopted', different), 'archived');
  assert.equal(publishedRevisionAfterArchive('archived', 'adopted', different, true), 'adopted');
  // Older articles without an adopted revision keep pointing at the preserved public copy.
  assert.equal(publishedRevisionAfterArchive('archived', undefined, same, true), 'archived');
});

test('a sibling article cover of the same template is not accepted as the delivered copy', async () => {
  // 2026-11-04: an exhaustive 9,702-pair run let b-ref-prc-a48 (Kanto) and a50 (Kinki) pass the whole-image
  // MAE rule, because only the kicker, one headline glyph and the subline differ. Latin text keeps the fixture
  // independent of the CJK fonts installed on the machine that runs the test.
  const sibling = ({ kicker, h1, sub }) => Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="670">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7e6"/><stop offset="1" stop-color="#7fb08a"/></linearGradient></defs>
      <rect width="1280" height="670" fill="url(#g)"/><rect x="700" y="60" width="520" height="550" rx="24" fill="#a7c4a0"/>
      <rect width="1280" height="14" fill="#1e3a8a"/>
      <text x="80" y="140" font-size="34" font-family="sans-serif" fill="#475569">${kicker}</text>
      <text x="80" y="300" font-size="84" font-weight="700" font-family="sans-serif" fill="#1e3a8a">${h1}</text>
      <text x="80" y="410" font-size="84" font-weight="700" font-family="sans-serif" fill="#1e3a8a">Top and bottom</text>
      <text x="80" y="560" font-size="34" font-family="sans-serif" fill="#334155">${sub}</text></svg>`);
  const kanto = await sharp(sibling({ kicker: 'Kanto 7 prefectures', h1: 'Each prefecture', sub: 'Rank of 7 Kanto prefectures' })).png().toBuffer();
  const kinki = await sharp(sibling({ kicker: 'Kinki 7 prefectures', h1: 'Each prefecturi', sub: 'Rank of 7 Kinki prefectures' })).png().toBuffer();
  const quantized = (png) => sharp(png).png({ palette: true, colours: 16 }).toBuffer();

  const rightOne = await comparePublicCover(await quantized(kanto), kanto);
  assert.equal(rightOne.matched, true, 'note quantization of the correct article is still accepted');
  const wrongOne = await comparePublicCover(await quantized(kinki), kanto);
  assert.equal(wrongOne.matched, false, 'a delivered cover that belongs to the sibling article must be rejected');
  assert.match(wrongOne.reason, /^public image differs/);
  assert.equal(publishedRevisionAfterArchive('archived', 'kanto', wrongOne), 'archived');
  assert.equal(publishedRevisionAfterArchive('archived', 'kanto', rightOne), 'kanto');
});

test('upload contract sends only the four observed image fields, never the article body', async () => {
  const requests = [];
  const fakeWindow = {
    __noteCoverBytes: Buffer.from('png').toString('base64'),
  };
  const execute = new Function(
    'window',
    'location',
    'fetch',
    uploadInBrowser({ noteId: 123, width: 1280, height: 670 })
  );
  execute(fakeWindow, { origin: 'https://note.com' }, async (url, init) => {
    requests.push({ url, init });
    return {
      status: 201,
      json: async () => ({ data: { url: 'https://assets.st-note.com/a.png' } }),
    };
  });
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(requests.length, 1);
  assert.equal(
    requests[0].url,
    'https://note.com/api/v1/image_upload/note_eyecatch'
  );
  assert.equal(requests[0].init.method, 'POST');
  assert.equal(requests[0].init.headers['X-Requested-With'], 'XMLHttpRequest');
  assert.deepEqual(
    [...requests[0].init.body.keys()],
    ['note_id', 'file', 'width', 'height']
  );
  assert.equal(requests[0].init.body.get('note_id'), '123');
  assert.equal(fakeWindow.__noteCoverResult.status, 201);
  assert.equal(fakeWindow.__noteCoverBytes, undefined);
});

test('a visual review holds only for the exact adopted file, delivered file and public URL that were compared', () => {
  const observed = { adoptedSha256: 'a'.repeat(64), deliveredSha256: 'd'.repeat(64),
    publicUrl: 'https://assets.st-note.com/production/uploads/images/1/cover.png?fit=bounds&width=1280' };
  const token = coverReviewToken(observed);
  const record = resolveCoverReview({ observed, token, reviewedAt: '2026-11-30T00:00:00.000Z' });
  assert.deepEqual(record, { ...observed, reviewedAt: '2026-11-30T00:00:00.000Z' });
  // The record keeps applying without the flag, also when only the delivery query changes.
  const requery = { ...observed, publicUrl: observed.publicUrl.split('?')[0] };
  assert.equal(resolveCoverReview({ observed: requery, previous: record }), record);
  for (const changed of [{ adoptedSha256: 'b'.repeat(64) }, { deliveredSha256: 'e'.repeat(64) },
    { publicUrl: 'https://assets.st-note.com/production/uploads/images/2/cover.png' }]) {
    assert.equal(resolveCoverReview({ observed: { ...observed, ...changed }, previous: record }), null);
    assert.throws(() => resolveCoverReview({ observed: { ...observed, ...changed }, token }), /does not match/);
  }
});

test('real painterly artwork: palette and JPEG delivery of the same cover is accepted, a sibling with other text is not', async () => {
  // Measured 2026-12-17 on 60 imagegen backgrounds (assets/blog/fullbleed-backgrounds) with the sibling text overlays
  // below: same image max block MAE 8.8 (256-32 colours), 11.8 (JPEG q70), 42.0 (16 colours, not a delivery note makes);
  // sibling min 77.0. Whole-image MAE and the share of channels off by 30+ overlap (sibling 2.8-4.5, a 16-colour
  // copy up to 10.1), so only the block gate may decide.
  const art = new URL('../../../../../assets/blog/fullbleed-backgrounds/2050-population-flood-exposure.jpg', import.meta.url);
  const background = await sharp(readFileSync(art)).resize(1280, 670, { fit: 'cover' }).removeAlpha().png().toBuffer();
  const cover = (kicker, h1, sub) => sharp(background).composite([{ input: Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="670"><rect x="60" y="50" width="560" height="70" rx="35" fill="#fff8d6"/>
     <text x="90" y="100" font-size="38" font-weight="700" font-family="sans-serif" fill="#2e6b2e">${kicker}</text>
     <text x="70" y="300" font-size="110" font-weight="900" font-family="sans-serif" fill="#101b4a" stroke="#fff7a8" stroke-width="10" paint-order="stroke">${h1}</text>
     <rect x="50" y="520" width="700" height="80" rx="40" fill="#3a8a3a"/>
     <text x="80" y="580" font-size="44" font-weight="700" font-family="sans-serif" fill="#fff">${sub}</text></svg>`) }]).png().toBuffer();
  const kanto = await cover('Kanto 7 prefectures', 'Each prefecture', 'Rank of 7 Kanto prefectures');
  const kinki = await cover('Kinki 7 prefectures', 'Each prefecturi', 'Rank of 7 Kinki prefectures');
  for (const delivered of [
    await sharp(kanto).png({ palette: true, colours: 256 }).toBuffer(),
    await sharp(kanto).png({ palette: true, colours: 64 }).toBuffer(),
    await sharp(kanto).png({ palette: true, colours: 32 }).toBuffer(),
    await sharp(kanto).jpeg({ quality: 70 }).toBuffer(),
  ]) { const r = await comparePublicCover(delivered, kanto); assert.equal(r.matched, true, r.reason); }
  for (const colours of [256, 16]) {
    const wrong = await comparePublicCover(await sharp(kinki).png({ palette: true, colours }).toBuffer(), kanto);
    assert.equal(wrong.matched, false, `sibling at ${colours} colours`);
  }
  // The case the old gate (MAE > 5 or 30+ share > 1%) wrongly stopped: smooth artwork banded by a coarse palette.
  const banded = await comparePublicCover(await sharp(background).png({ palette: true, colours: 16 }).toBuffer(), background);
  assert.equal(banded.matched, true, banded.reason);
  assert.ok(banded.meanPixelError > 5 && banded.largeDeltaFraction > 0.01, 'fixture reproduces the old false rejection');
});
