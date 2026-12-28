import assert from "node:assert/strict";
import { test } from "node:test";

import { lintMetricScope, readMetricScope } from "../metric-scope-lint.mjs";

const charts = [{ json: { rankingKey: "k" }, source: {} }];
const city = () => ({ capitalCity: true, prefectureFinance: false });
const finance = () => ({ capitalCity: false, prefectureFinance: true });

test("県庁所在市の世帯の値を、断りなく県の値として書いた記事を止める", () => {
  assert.equal(lintMetricScope("兵庫県がパンの支出で1位です。", charts, city).blockers.length, 1);
  assert.equal(lintMetricScope("値は県庁所在市の二人以上の世帯のものです。", charts, city).blockers.length, 0);
  // 要約だけに断りがあっても、本文から読む人には届かない
  assert.equal(lintMetricScope("---\ndescription: 県庁所在市の値\n---\n兵庫県が1位です。", charts, city).blockers.length, 1);
  assert.equal(lintMetricScope("兵庫県が1位です。", charts, () => null).blockers.length, 0);
});

test("県の会計だけの指標を、市町村分込みと書いた文を知らせ、含まないと書いた文は通す", () => {
  assert.equal(lintMetricScope("地方税は、道府県税と市町村税を合わせた額です。", charts, finance).warnings.length, 1);
  assert.equal(lintMetricScope("市町村への交付分を含む額です。", charts, finance).warnings.length, 1);
  assert.equal(lintMetricScope("市町村分は含みません。", charts, finance).warnings.length, 0);
});

test("散布図の2つの軸の指標も見る", () => {
  const scatter = [{ json: {}, source: { xKey: "a", yKey: "b" } }];
  assert.equal(lintMetricScope("相関があります。", scatter, (key) => ({ capitalCity: key === "b" })).blockers.length, 1);
});

test("実際の定義から範囲を読む", () => {
  assert.equal(readMetricScope("bread-consumption-expenditure").capitalCity, true);
  assert.equal(readMetricScope("local-tax-prefecture").prefectureFinance, true);
  assert.equal(readMetricScope("total-population").capitalCity, false);
});
