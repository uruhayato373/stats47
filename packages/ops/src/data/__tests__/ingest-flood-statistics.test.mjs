import assert from "node:assert/strict";
import test from "node:test";
import { PREFECTURES } from "../../../../area/mirror/prefectures.cjs";
import { METRIC_KEYS, mergeWithPublished, rankByValue } from "../ingest-flood-statistics.mjs";

test("9 指標すべてを、共通の表-2 の読み取りの列と同じ組で扱う", () => {
  assert.equal(METRIC_KEYS.length, 9);
  assert.ok(METRIC_KEYS.every((key) => key.startsWith("flood-")));
});

test("同じ値は同じ順位になる", () => {
  const rank = rankByValue([{ areaName: "a", value: 5 }, { areaName: "b", value: 9 }, { areaName: "c", value: 5 }, { areaName: "d", value: 1 }]);
  assert.deepEqual([...rank], [["b", 1], ["a", 2], ["c", 2], ["d", 4]]);
});

const config = { key: "flood-deaths", unit: "人" };
const legacyRow = (p, year, value) => ({ areaCode: p.prefCode, areaName: p.prefName, yearCode: String(year), yearName: `${year}年度`, value, unit: "人", rank: value === null ? null : 1 });

test("2014 年以前の公開値 (値なしを含む) は 1 行も変えず、2015 年以降だけを足す", () => {
  const published = { metricKey: "flood-deaths", entityKind: "prefecture", rows: PREFECTURES.map((p, i) => legacyRow(p, 2014, i % 2 ? null : 3)) };
  const newValues = new Map([[2015, new Map(PREFECTURES.map((p, i) => [p.prefName, i]))]]);
  const { payload, diff, preservedNullRows } = mergeWithPublished({ config, published, newValues, generatedAt: "t", recipe: { configHash: "h" } });
  assert.deepEqual(payload.rows.slice(0, 47), published.rows);
  assert.deepEqual({ ...diff }, { published: 47, preserved: 47, added: 47, changed: 0, removed: 0 });
  assert.equal(preservedNullRows, 23);
  assert.deepEqual(payload.meta.yearRange, ["2014", "2015"]);
  assert.equal(payload.rows.filter((r) => r.yearCode === "2015" && r.value === 0).length, 1); // 0 は 0 のまま (null にしない)
  assert.ok(payload.rows.filter((r) => r.yearCode === "2015").every((r) => r.yearName === "2015年")); // 水害統計は暦年のとりまとめ (e-Stat の調査の説明)
});

test("取り直し (すでに 2015 年以降が入っている公開値) でも、2014 年以前は変わらず 2015 年以降は作り直す", () => {
  const rows = [...PREFECTURES.map((p) => legacyRow(p, 2014, 1)), ...PREFECTURES.map((p) => legacyRow(p, 2015, 7))];
  const newValues = new Map([[2015, new Map(PREFECTURES.map((p) => [p.prefName, 2]))]]);
  const { diff } = mergeWithPublished({ config, published: { metricKey: "flood-deaths", rows }, newValues, generatedAt: "t", recipe: { configHash: "h" } });
  assert.equal(diff.changed, 47);
  assert.equal(diff.added, 0);
});
