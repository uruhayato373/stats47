import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { datasetPath } from '../../../../../config/datasets.mjs';
import { emptyCoverArticle, readCoverLedger, updateCoverLedger } from '../cover-assets.mjs';
import { LEDGER_ROOT, readArticleLedger } from '../article-ledger.mjs';
import { assertPublishable, bodyContent, contentDifferences, expectedContent, jstDate, noteDifferences, publishPayload, readOptions,
  recordPublication, submitOnce, tagDifferences } from '../publish-draft.mjs';

const KEY = 'nabcdef012345';
const MARKDOWN = `---\ntitle: "題名"\n---\n\n導入の**強調**です。\n\n## 見出し\n\n![図](images/a.png)\n\n1. 一つ目\n2. 二つ目\n\n- 箇条\n\n> 引用文\n\nhttps://stats47.jp/ranking/x\n`;
const BODY = '<p>導入の<strong>強調</strong>です。<br></p><h2>見出し</h2><figure><img src="a.png"><figcaption></figcaption></figure>'
  + '<ol><li><p>一つ目</p></li><li><p>二つ目</p></li></ol><ul><li><p>箇条</p></li></ul><figure><blockquote><p>引用文</p></blockquote><figcaption></figcaption></figure>'
  + '<figure data-src="https://stats47.jp/ranking/x" embedded-service="external-article" embedded-content-key="emb1"></figure>';
const expected = expectedContent(MARKDOWN);
const tags = ['#統計', '#CLI'];
const spec = { title: '題名', expected, tags };
const payload = { name: '題名', price: 0, separator: null, free_body: BODY, pay_body: '', hashtags: [], exclude_from_creator_top: false, status: 'published' };
const note = { key: KEY, id: 7, name: '題名', status: 'published', price: 0, separator: null, is_limited: false, body: BODY,
  eyecatch: 'https://assets.st-note.com/a.png?width=1', user: { urlname: 'stats47' }, publish_at: '2027-01-05T07:30:00.000+09:00' };
const article = { key: 'h-a', vertical: 'stats47-note', title: '題名', magazine: null, isPaid: false, status: 'draft',
  r2Path: 'note/stats47-note/h-a', body: { store: 'r2-public', manifest: { sha256: 'a'.repeat(64), files: 1, bytes: 1, savedAt: '2026-12-27T00:00:00.000Z' } } };

test('the manuscript and the note body reduce to the same text, cards and images', () => {
  assert.deepEqual(expected, { text: '導入の強調です。見出し一つ目二つ目箇条引用文', cards: ['https://stats47.jp/ranking/x'], images: 1 });
  assert.deepEqual(contentDifferences(expected, bodyContent(BODY)), []);
});

test('a changed sentence, a lost card and a lost figure are each reported', () => {
  assert.match(contentDifferences(expected, bodyContent(BODY.replace('二つ目', '三つ目')))[0], /本文が原稿と違う/);
  assert.match(contentDifferences(expected, bodyContent(BODY.replace(/<figure data-src.*$/, '')))[0], /リンクカード/);
  assert.match(contentDifferences(expected, bodyContent(BODY.replace(/<figure><img.*?<\/figure>/, '')))[0], /画像の数/);
});

test('paid, member, unsaved and already published-elsewhere articles are refused', () => {
  assert.doesNotThrow(() => assertPublishable(article, KEY));
  assert.throws(() => assertPublishable({ ...article, isPaid: true }, KEY), /有料/);
  assert.throws(() => assertPublishable({ ...article, vertical: 'membership' }, KEY), /一般記事ではない/);
  assert.throws(() => assertPublishable({ ...article, body: { store: 'r2-private', manifest: article.body.manifest } }, KEY), /公開 R2/);
  assert.throws(() => assertPublishable({ ...article, body: { store: 'r2-public', manifest: null } }, KEY), /公開 R2/);
  assert.throws(() => assertPublishable({ ...article, noteUrl: 'https://note.com/stats47/n/n000000000000' }, KEY), /別の公開 URL/);
  assert.throws(() => assertPublishable(article, 'https://note.com/x'), /--note/);
});

test('the outgoing payload changes only the hashtags', () => {
  assert.deepEqual(publishPayload(payload, spec), { ...payload, hashtags: tags });
});

test('a payload that would publish something else is stopped', () => {
  for (const [change, message] of [[{ name: '別' }, /題名/], [{ price: 500 }, /価格/], [{ separator: 'x' }, /境界/], [{ pay_body: '<p>a</p>' }, /有料部分/],
    [{ free_body: '' }, /本文/], [{ exclude_from_creator_top: true }, /クリエイターページ/]])
    assert.throws(() => publishPayload({ ...payload, ...change }, spec), message);
});

test('account, cover and visibility are compared, and tags ignore order and letter case', () => {
  assert.deepEqual(noteDifferences(note, spec), []);
  assert.equal(noteDifferences({ ...note, user: { urlname: 'other' }, eyecatch: null, is_limited: true }, spec).length, 3);
  const withTags = (names) => ({ hashtag_notes: names.map((name) => ({ hashtag: { name } })) });
  assert.deepEqual(tagDifferences(tags, withTags(['#cli', '#統計'])), []);
  assert.match(tagDifferences(tags, withTags(['#統計']))[0], /足りない #cli/);
});

/** Playwright の page の代わり。ボタンを押すと、requests を順に送ったことにする。 */
function fakePage(requests) {
  const delivered = [];
  let handler, resolve;
  const answered = new Promise((done) => { resolve = done; });
  return { delivered,
    route: async (_, fn) => { handler = fn; },
    waitForResponse: () => answered,
    submit: { click: async () => {
      for (const { id = 7, body = payload } of requests) {
        const url = `https://note.com/api/v1/text_notes/${id}`;
        const request = { method: () => 'PUT', url: () => url, postDataJSON: () => body };
        const answer = (status) => resolve({ status: () => status });
        await handler({ request: () => request, continue: async ({ postData }) => { delivered.push(JSON.parse(postData)); answer(200); }, fulfill: async ({ status }) => answer(status) });
      }
    } } };
}

test('one approved request reaches note, a second one does not', async () => {
  const page = fakePage([{}, {}]);
  assert.deepEqual(await submitOnce(page, page.submit, 7, spec), { sent: true, status: 200 });
  assert.equal(page.delivered.length, 1);
  assert.deepEqual(page.delivered[0].hashtags, tags);
});

test('a wrong payload or another article never reaches note', async () => {
  for (const request of [{ body: { ...payload, price: 500 } }, { id: 8 }]) {
    const page = fakePage([request]);
    await assert.rejects(submitOnce(page, page.submit, 7, spec), /止めた/);
    assert.equal(page.delivered.length, 0);
  }
});

test('nothing is published unless --commit is written out', () => {
  assert.deepEqual({ ...readOptions(['--key', 'h-a', '--note', KEY]) }, { commit: false, key: 'h-a', note: KEY });
  assert.equal(readOptions(['--key', 'h-a', '--note', KEY, '--commit']).commit, true);
  assert.throws(() => readOptions(['--key', 'h-a', '--note', KEY, '--publish']), { code: 'ERR_PARSE_ARGS_UNKNOWN_OPTION' });
  assert.throws(() => readOptions(['--key', 'h-a']), /使い方/);
});

test('the article and cover ledgers receive the same URL and the Japanese publication date', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'publish-draft-'));
  try {
    fs.mkdirSync(path.join(root, 'data/note'), { recursive: true });
    fs.writeFileSync(path.join(root, datasetPath('note.articles')), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(LEDGER_ROOT, datasetPath('note.articles')), 'utf8')), articles: [article] }));
    fs.copyFileSync(path.join(LEDGER_ROOT, datasetPath('note.magazines')), path.join(root, datasetPath('note.magazines')));
    await updateCoverLedger((ledger) => { ledger.articles.push(emptyCoverArticle(article)); }, root);
    const url = await recordPublication('h-a', { ...note, publish_at: '2027-01-04T22:30:00.000Z' }, { root, observedAt: '2027-01-04T22:31:00.000Z' });
    const [saved] = readArticleLedger(root).articles;
    assert.equal(url, `https://note.com/stats47/n/${KEY}`);
    assert.deepEqual([saved.status, saved.noteUrl, saved.publishedAt], ['published', url, '2027-01-05']);
    const [cover] = readCoverLedger(root).articles;
    assert.deepEqual([cover.noteUrl, cover.published.status, cover.published.url], [url, 'configured', note.eyecatch]);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
  assert.equal(jstDate('2027-01-05T07:30:00.000+09:00'), '2027-01-05');
});
