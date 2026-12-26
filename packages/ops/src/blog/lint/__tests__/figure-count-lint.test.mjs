import assert from "node:assert/strict";
import { test } from "node:test";

import { lintFigureCount } from "../figure-count-lint.mjs";

const svg = () => "<svg><text>上位5県</text><text>下位5県</text></svg>";

test("図に無い件数を代替テキストに書いた記事を止める", () => {
  assert.equal(lintFigureCount("![預金残高 上位10・下位10](data/a.svg)", svg).blockers.length, 2);
  assert.equal(lintFigureCount("![預金残高 上位5・下位5](data/a.svg)", svg).blockers.length, 0);
  // 件数を持たない図 (地図など) と、読めない図は判定しない
  assert.equal(lintFigureCount("![預金残高 上位10](data/a.svg)", () => "<svg/>").blockers.length, 0);
  assert.equal(lintFigureCount("![預金残高 上位10](data/a.svg)", () => null).blockers.length, 0);
});

test("同じ値の県に違う順位を付けた文を止め、値が違う並びは通す", () => {
  assert.equal(lintFigureCount("2位は秋田県で37.3kg、3位は山形県で37.3kgです。", svg).blockers.length, 1);
  assert.equal(lintFigureCount("2位は佐賀県で100％、3位は宮崎県で100％、4位は鹿児島県で100％です。", svg).blockers.length, 2);
  assert.equal(lintFigureCount("2位は秋田県で37.4kg、3位は山形県で37.3kgです。", svg).blockers.length, 0);
  assert.equal(lintFigureCount("4位は三重県の3.54%、5位は岐阜県の3.54%でした。三重県と岐阜県の差はごくわずかです。", svg).blockers.length, 0);
  assert.equal(lintFigureCount("下位は43位の千葉県と44位の奈良県がともに127人です。", svg).blockers.length, 1);
  assert.equal(lintFigureCount("46位の徳島県と47位の高知県はどちらも四国にあります。", svg).blockers.length, 0);
  assert.equal(lintFigureCount("6位の長野県は98.3％、7位の大阪府も98.3％、8位の富山県は97.8％です。", svg).blockers.length, 1);
});
