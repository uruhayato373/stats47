import assert from "node:assert/strict";
import test from "node:test";

import { bestMatch, coreTerms, groupQueries, isPrefectureStatQuery, loadDocuments, normalize } from "../unanswered-queries.mjs";

test("書き方の違う同じ問いは同じ語の並びになる", () => {
  assert.deepEqual(coreTerms("うどん消費量 ランキング 2026"), coreTerms("うどん 消費量 都道府県"));
  assert.deepEqual(coreTerms("死産率が最も高い都道府県はどこですか"), ["死産率"]);
  assert.deepEqual(coreTerms("工業出荷額 ランキング"), ["製造品出荷額"]);
  assert.deepEqual(coreTerms("納豆 消費 量 都 道府県"), ["消費", "納豆"]);
});

test("県の順位を探していない語と、県の統計で答えない語は数えない", () => {
  assert.equal(isPrefectureStatQuery("死産率 都道府県"), true);
  assert.equal(isPrefectureStatQuery("製造品出荷額 市町村 ランキング"), false);
  assert.equal(isPrefectureStatQuery("大学 偏差値 ランキング"), false);
  assert.equal(isPrefectureStatQuery("うどんの作り方"), false);
});

test("週をまたぐ同じ語は足さずに最大値、書き方違いの語は 1 つにまとめる", () => {
  const rows = [
    { query: "死産率 都道府県", clicks: "1", impressions: "20" },
    { query: "死産率 都道府県", clicks: "2", impressions: "30" },
    { query: "死産率 ランキング", clicks: "0", impressions: "5" },
  ];
  const [group] = groupQueries(rows);
  assert.deepEqual([group.terms, group.clicks, group.impressions, group.queries.length], [["死産率"], 2, 35, 2]);
});

test("全部の語が 1 ページにあれば covered、無ければ点が下がる", () => {
  const documents = [{ id: "/ranking/a", title: "死産率", text: normalize("死産率 出産千対") }];
  assert.equal(bestMatch(["死産率"], documents).score, 1);
  assert.ok(bestMatch(["酷暑日"], documents).score < 0.7);
});

test("公開ページの題と指標の名前を照合の対象に読み込める", async () => {
  const documents = await loadDocuments();
  assert.equal(bestMatch(coreTerms("道の駅の数 ランキング"), documents).score, 1);
  assert.equal(bestMatch(coreTerms("人工死産率 ランキング"), [{ id: "x", title: "死産率", text: "死産率" }]).score < 1, true);
});
