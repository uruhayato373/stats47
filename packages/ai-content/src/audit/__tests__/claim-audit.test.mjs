import assert from "node:assert/strict";
import test from "node:test";

import { findAverageSideErrors, findMissingScope, findRatioMismatches, scopeTerms } from "../claim-audit.mjs";

// 値は 2026-12-22 の抜き取り審査で見つかった実例
test("限定語: 女性だけの値を全体の就業者数として書いた文を止める", () => {
  assert.deepEqual(findMissingScope("就業者数が1位の都道府県は東京都で、273.5万人です。", "女"), ["女"]);
  assert.deepEqual(findMissingScope("女性の就業者数が1位の都道府県は東京都です。", "女"), []);
});

test("限定語: 総数など意味を変えない副題は求めない", () => {
  assert.deepEqual(scopeTerms("総数"), []);
  assert.deepEqual(findMissingScope("病院数が最も多いのは東京都です。", "総数"), []);
});

test("限定語: 言い回しの違いは同じ限定とみなす", () => {
  assert.deepEqual(findMissingScope("民営の小売業の事業所数", "民営・小売業"), []);
  assert.deepEqual(findMissingScope("3種類以上の交通手段を利用する人", "利用交通手段が3種類以上"), []);
  assert.deepEqual(findMissingScope("市町村の清掃費", "市町村財政"), []);
});

test("倍率: 丸めた値から計算した倍率を止め、書いた桁までの丸めは許す", () => {
  const range = { max: 692864, min: 5501 };
  assert.equal(findRatioMismatches("1位の東京都と最下位の秋田県の倍率は約115倍です。", range).length, 1);
  assert.equal(findRatioMismatches("1位の東京都と最下位の秋田県の倍率は約126倍です。", range).length, 0);
  assert.equal(findRatioMismatches("1位は最下位の約130倍です。", range).length, 0);
});

test("倍率: 地方の中の比較と、1 位と最下位でない比較は判定しない", () => {
  const range = { max: 100, min: 10 };
  assert.equal(findRatioMismatches("関東では1位の県が最下位の県の3倍です。", range).length, 0);
  assert.equal(findRatioMismatches("1位と最下位の差は大きく、8倍を超えます。", range).length, 0);
  assert.equal(findRatioMismatches("1位の東京都は平均の3倍です。", range).length, 0);
});

test("平均との上下: 観測値と逆の主張を止め、否定と別の県が挟まる文は判定しない", () => {
  const ctx = { areas: [{ areaName: "北海道", value: 208 }, { areaName: "青森県", value: 50 }], average: 125 };
  assert.equal(findAverageSideErrors("北海道は2.08兆円で47都道府県の単純平均を下回ります。", ctx).length, 1);
  assert.equal(findAverageSideErrors("北海道は47都道府県の単純平均を上回ります。", ctx).length, 0);
  assert.equal(findAverageSideErrors("北海道は高い一方、青森県は単純平均を下回ります。", ctx).length, 0);
  assert.equal(findAverageSideErrors("北海道が地方内で最上位ですが、全体としては単純平均を下回ります。", ctx).length, 0);
});

test("倍率: 単位が「倍」の指標では値・差を倍率と読まず、誤った倍率は止める", () => {
  const ctx = { max: 13.63, min: 2.06, average: 3.673, unit: "倍" };
  assert.equal(findRatioMismatches("1位の東京都が13.63倍、最下位の沖縄県が2.06倍で、差は11.57倍です。", ctx).length, 0);
  assert.equal(findRatioMismatches("1位の東京都は最下位の沖縄県の6.62倍で、差は11.57倍です。", ctx).length, 0);
  assert.equal(findRatioMismatches("1位の東京都は最下位の沖縄県の7.9倍です。", ctx).length, 1);
  assert.equal(findRatioMismatches("1位と最下位の差は11.57倍です。", { ...ctx, unit: "人" }).length, 1);
});
