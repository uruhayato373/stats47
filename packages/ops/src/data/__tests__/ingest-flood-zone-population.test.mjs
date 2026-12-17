import assert from "node:assert/strict";
import test from "node:test";
import { PREFECTURES } from "../../../../area/mirror/prefectures.cjs";
import { buildFloodZoneRows } from "../ingest-flood-zone-population.mjs";

const generatedAt = "2026-09-05T00:00:00.000Z";
/** 県 i の割合が (i + 0.04)% になる入力。公開中の県集計は小数第 1 位に丸めた値 */
const fixture = () => ({
  item: { slug: "population-flood-risk", generatedAt,
    rows: PREFECTURES.map((p, i) => ({ areaCode: p.prefCode, values: { floodExposureShare2020: i } })) },
  details: new Map(PREFECTURES.map((p, i) => [p.prefCode, { slug: "population-flood-risk", generatedAt, areaCode: p.prefCode,
    summary: { population2020: 100000, exposedPopulation2020: i * 1000 + 40 } }])),
});

test("割合は丸める前の人口から計算し、公開中の丸めた値で同じ順位にしない", () => {
  const rows = buildFloodZoneRows(fixture());
  assert.equal(rows.length, 47);
  assert.equal(rows[10].value, 10.04);
});

test("公開中の県集計と合わない県があれば止まる", () => {
  const input = fixture();
  input.item.rows[3].values.floodExposureShare2020 = 9;
  assert.throws(() => buildFloodZoneRows(input), /does not match the published 9/);
});

test("県が欠けたとき、別の回の生成物が混ざったときは止まる", () => {
  const missing = fixture();
  missing.details.delete("13000");
  assert.throws(() => buildFloodZoneRows(missing), /missing prefecture detail/);
  const mixed = fixture();
  mixed.details.get("13000").generatedAt = "2026-01-01T00:00:00.000Z";
  assert.throws(() => buildFloodZoneRows(mixed), /different builds/);
});
