import assert from "node:assert/strict";
import test from "node:test";
import { PREFECTURES } from "../../../../area/mirror/prefectures.cjs";
import { buildPayloads } from "../ingest-geo-growth-metrics.mjs";

const cityNames = new Map(Array.from({ length: 600 }, (_, i) => [String(10000 + i), `市${i}`]));
const fixture = () => ({
  source: { metricKey: "sample-share", slug: "sample" },
  values: {
    metricKey: "sample-share", year: "2020",
    prefectures: PREFECTURES.map((p, i) => ({ areaCode: p.prefCode, value: i })),
    cities: [...cityNames.keys()].map((areaCode, i) => ({ areaCode, value: i % 100 })),
  },
  conservation: { status: "PASS", passed: 3, total: 3 },
  cityNames, recipe: { configHash: "x" }, yearFormat: "calendar", generatedAt: "2026-12-27T00:00:00.000Z",
});

test("県と市区町村を別のファイルにし、同じ値は同じ順位にする", () => {
  const [prefecture, city] = buildPayloads(fixture());
  assert.equal(prefecture.rows.length, 47);
  assert.equal(prefecture.rows.find((r) => r.areaCode === "47000").rank, 1);
  assert.equal(city.rows.filter((r) => r.rank === 1).length, 6);
  assert.equal(city.rows[0].prefectureCode, "10");
  assert.equal(city.rows[0].yearName, "2020年");
});

test("洪水のように県の値を別の取り込みが持つ指標は、市区町村だけを書く", () => {
  const input = fixture();
  input.source.cityOnly = true;
  assert.deepEqual(buildPayloads(input).map((p) => p.entityKind), ["city"]);
});

test("地点が少なく市区町村に分けられない指標は、県だけを書く", () => {
  const input = fixture();
  input.source.prefectureOnly = true;
  assert.throws(() => buildPayloads(input), /市区町村の値がある/);
  input.values.cities = [];
  assert.deepEqual(buildPayloads(input).map((p) => p.entityKind), ["prefecture"]);
});

test("検算に落ちた版・割合でない値・名前の無い市区町村は書かない", () => {
  const failed = fixture();
  failed.conservation = { status: "FAIL", passed: 2, total: 3 };
  assert.throws(() => buildPayloads(failed), /検算が PASS でない/);
  const over = fixture();
  over.values.cities[0].value = 101;
  assert.throws(() => buildPayloads(over), /割合でない/);
  const unknown = fixture();
  unknown.values.cities[0].areaCode = "99999";
  assert.throws(() => buildPayloads(unknown), /名前の無い地域 99999/);
});

test("割合でない指標は、書かれた単位で 100 を超える値を通し、負の値は止める", () => {
  const density = fixture();
  density.values.unit = "人/km²";
  density.values.cities[0].value = 17000;
  const [, city] = buildPayloads(density);
  assert.equal(city.rows.find((r) => r.value === 17000).unit, "人/km²");
  density.values.cities[0].value = -1;
  assert.throws(() => buildPayloads(density));
});
