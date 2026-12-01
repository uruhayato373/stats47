import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { swapFigureImages, swapSelectedFigureImages, sameExceptImages, buildUpdateEntry, appendUpdateRecord } from "../update-note-body-figures.mjs";

const A = "https://assets.st-note.com/img/1/a.png";
const B = "https://assets.st-note.com/img/2/b.png";
const fig = (src, w = 1000, h = 1000) => `<figure name="f" id="f"><img src="${src}" width="${w}" height="${h}"></figure>`;
const body = `<p>前</p>${fig(A)}<p>中</p>${fig(B + "?width=620")}<p>後</p>`;
const img = { url: "https://assets.st-note.com/img/9/new.png", width: 1080, height: 1350 };

test("選択差し替えは指定した画像だけを変え、他は同一のまま", () => {
  const out = swapSelectedFigureImages(body, [{ oldSrc: A, ...img }]);
  assert.ok(out.includes(`src="${img.url}" width="620" height="775"`));
  assert.ok(out.includes(fig(B + "?width=620")));
  assert.ok(sameExceptImages(body, out));
});

test("src の query は照合で無視する", () => {
  const out = swapSelectedFigureImages(body, [{ oldSrc: B, ...img }]);
  assert.ok(out.includes(img.url) && !out.includes("b.png"));
  assert.ok(out.includes(fig(A)));
});

test("本文に無い oldSrc は止める", () => {
  assert.throws(() => swapSelectedFigureImages(body, [{ oldSrc: "https://assets.st-note.com/img/0/x.png", ...img }]), /本文に無い/);
});

test("同じ oldSrc の重複指定と、本文側の重複は止める", () => {
  assert.throws(() => swapSelectedFigureImages(body, [{ oldSrc: A, ...img }, { oldSrc: `${A}?x=1`, ...img }]), /重複/);
  assert.throws(() => swapSelectedFigureImages(body + fig(A), [{ oldSrc: A, ...img }]), /2 件/);
});

test("既存の swapFigureImages は順番どおりに全部差し替え、数違いは止める", () => {
  const out = swapFigureImages(body, [img, img]);
  assert.equal(out.split(img.url).length - 1, 2);
  assert.throws(() => swapFigureImages(body, [img]), /2 枚/);
});

test("記録の形を Schema で確かめて追記し、既存の記録は消さない", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "figupd-"));
  const entry = (at) => buildUpdateEntry({
    key: "a-maximum-temperature", noteUrl: "https://note.com/stats47/n/n0123456789ab", at,
    images: [{ oldSrc: A, newSrc: img.url, file: "x.png", sha256: "a".repeat(64), width: 1080, height: 1350 }],
    checks: { images: true, textUnchanged: true, hashtags: true, published: true },
  });
  const file = appendUpdateRecord(entry("2026-12-02T00:00:00.000Z"), { root });
  appendUpdateRecord(entry("2026-12-03T00:00:00.000Z"), { root });
  const doc = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(doc.updates.length, 2);
  assert.equal(doc.updates[0].images[0].oldSrc, A);
  assert.throws(() => appendUpdateRecord({ ...entry("2026-12-04T00:00:00.000Z"), checks: {} }, { root }));
});
