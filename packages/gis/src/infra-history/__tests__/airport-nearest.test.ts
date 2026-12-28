import { PREFECTURE_LIST_2DIGIT } from "@stats47/area";
import { describe, expect, test } from "vitest";

import { buildAirportNearest, parseAirportNearest } from "../airport-nearest";

const prefectures = PREFECTURE_LIST_2DIGIT.map(({ code }) => ({ pref: code, facilities: "0", meanKm: "73.6", farPct: "95.8" }));
const nearest = PREFECTURE_LIST_2DIGIT.flatMap(({ code }) => [
  { pref: code, facility: "松本空港", sharePct: "57.3" },
  { pref: code, facility: "調布飛行場", sharePct: "42.7" },
]);

describe("県ごとの最寄りの空港", () => {
  test("検算済みの集計を県ごとにまとめ、書いた形をそのまま読み戻せる", () => {
    const file = buildAirportNearest(prefectures, nearest);
    expect(file.prefectures["19"]).toEqual({
      airports: 0,
      meanKm: 73.6,
      over50kmPct: 95.8,
      nearest: [{ name: "松本空港", sharePct: 57.3 }, { name: "調布飛行場", sharePct: 42.7 }],
    });
    expect(parseAirportNearest(JSON.parse(JSON.stringify(file)))).toEqual(file);
  });

  test("県が欠けた集計と、空港が抜けて割合の和が 100% にならない集計は作らない", () => {
    expect(() => buildAirportNearest(prefectures.slice(1), nearest)).toThrow();
    expect(() => buildAirportNearest(prefectures, nearest.slice(1))).toThrow();
  });

  test("数でない値は 0 にせず読まない", () => {
    expect(() => buildAirportNearest(prefectures.map((row) => ({ ...row, meanKm: "不明" })), nearest)).toThrow();
    expect(parseAirportNearest(null)).toBeNull();
  });
});
