import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { appendUpdateRecord, buildUpdateEntry, sameExceptImages, swapFigureImages, swapSelectedFigureImages } from '../update-note-body-figures.mjs';

const figure = (src, h = 620) => `<figure name="a"><img src="${src}" alt="" width="620" height="${h}"><figcaption></figcaption></figure>`;
const card = '<figure name="c" data-src="https://stats47.jp/" embedded-service="external-article"><a href="x">カード</a></figure>';
const body = `<p>本文</p>${figure('old-1.png')}<p>続き</p>${figure('old-2.png', 326)}${card}`;
const images = [{ url: 'new-1.png', width: 1080, height: 1350 }, { url: 'new-2.png', width: 1080, height: 1350 }];

test('画像の figure だけを順番どおりに替え、高さを型の比率へ直す', () => {
  const next = swapFigureImages(body, images);
  assert.ok(next.indexOf('new-1.png') < next.indexOf('new-2.png'));
  assert.ok(!next.includes('old-'));
  assert.equal((next.match(/height="775"/g) ?? []).length, 2);
  assert.ok(next.includes(card));
  assert.ok(sameExceptImages(body, next));
});

test('本文の画像の数が合わなければ止める', () => {
  assert.throws(() => swapFigureImages(body, images.slice(0, 1)), /画像が 2 枚/);
});

test('文章が変わると同じとみなさない', () => {
  assert.equal(sameExceptImages(body, body.replace('続き', '別の文')), false);
});

// --- 選択差し替え (--plan) と記録 ---
const A = 'https://assets.st-note.com/img/1/a.png';
const B = 'https://assets.st-note.com/img/2/b.png';
const fig = (src, w = 1000, h = 1000) => `<figure name="f" id="f"><img src="${src}" width="${w}" height="${h}"></figure>`;
const sel = `<p>前</p>${fig(A)}<p>中</p>${fig(`${B}?width=620`)}<p>後</p>`;
const next = { url: 'https://assets.st-note.com/img/9/new.png', width: 1080, height: 1350 };

test('選択差し替えは指定した画像だけを変え、他は同一のまま', () => {
  const out = swapSelectedFigureImages(sel, [{ oldSrc: A, ...next }]);
  assert.ok(out.includes(`src="${next.url}" width="620" height="775"`));
  assert.ok(out.includes(fig(`${B}?width=620`)));
  assert.ok(sameExceptImages(sel, out));
});

test('src の query は照合で無視する', () => {
  const out = swapSelectedFigureImages(sel, [{ oldSrc: B, ...next }]);
  assert.ok(out.includes(next.url) && !out.includes('b.png'));
  assert.ok(out.includes(fig(A)));
});

test('本文に無い oldSrc は止める', () => {
  assert.throws(() => swapSelectedFigureImages(sel, [{ oldSrc: 'https://assets.st-note.com/img/0/x.png', ...next }]), /本文に無い/);
});

test('同じ oldSrc の重複指定と、本文側の重複は止める', () => {
  assert.throws(() => swapSelectedFigureImages(sel, [{ oldSrc: A, ...next }, { oldSrc: `${A}?x=1`, ...next }]), /重複/);
  assert.throws(() => swapSelectedFigureImages(sel + fig(A), [{ oldSrc: A, ...next }]), /2 件/);
});

test('記録の形を Schema で確かめて追記し、既存の記録は消さない', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'figupd-'));
  const entry = (at) => buildUpdateEntry({
    key: 'a-maximum-temperature', noteUrl: 'https://note.com/stats47/n/n0123456789ab', at,
    images: [{ oldSrc: A, newSrc: next.url, file: 'x.png', sha256: 'a'.repeat(64), width: 1080, height: 1350 }],
    checks: { images: true, textUnchanged: true, hashtags: true, published: true },
  });
  const file = appendUpdateRecord(entry('2026-12-02T00:00:00.000Z'), { root });
  appendUpdateRecord(entry('2026-12-03T00:00:00.000Z'), { root });
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(doc.updates.length, 2);
  assert.equal(doc.updates[0].images[0].oldSrc, A);
  assert.throws(() => appendUpdateRecord({ ...entry('2026-12-04T00:00:00.000Z'), checks: {} }, { root }));
});

// --- 画像の削除 (file: null) ---
test('remove 指定はその figure ごと消し、他は同一のまま。sameExceptImages は消した分だけ許す', () => {
  const out = swapSelectedFigureImages(sel, [{ oldSrc: A, remove: true }, { oldSrc: B, ...next }]);
  assert.ok(!out.includes('a.png') && !out.includes(fig(A)));
  assert.ok(out.includes(next.url));
  assert.ok(sameExceptImages(sel, out, { removedSrcs: [A] }));
  assert.equal(sameExceptImages(sel, out), false);
  assert.equal(sameExceptImages(sel, out, { removedSrcs: [B] }), false);
});

test('消す指定の画像が本文に無ければ止める', () => {
  assert.throws(() => swapSelectedFigureImages(sel, [{ oldSrc: 'https://assets.st-note.com/img/0/x.png', remove: true }]), /本文に無い/);
});
