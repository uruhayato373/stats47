import { PREFECTURE_LIST_2DIGIT } from "@stats47/area";
import { describe, expect, test } from "vitest";

import { buildStationOutlook, parseStationOutlook } from "../station-outlook";

const prefectures = PREFECTURE_LIST_2DIGIT.map(({ code }) => ({ pref: code, stations: "3", compared: "2", half: "1", grow: "0" }));
const stations = PREFECTURE_LIST_2DIGIT.flatMap(({ code }) => [
  { pref: code, name: "小さい駅", cityName: "秋田県 男鹿市", around2020: "900", around2050: "300", changePct: "-66.7" },
  { pref: code, name: "大きい駅", cityName: "秋田県 秋田市", around2020: "9000", around2050: "7000", changePct: "-22.2" },
]);

describe("駅の周りの人口の見通し", () => {
  test("県ごとにまとめ、周りの人口が多い駅から並べ、書いた形をそのまま読み戻せる", () => {
    const file = buildStationOutlook(prefectures, stations);
    expect(file.national).toEqual({ compared: 94, half: 47, grow: 0 });
    expect(file.prefectures["05"].largest.map((station) => [station.name, station.cityName])).toEqual([["大きい駅", "秋田市"], ["小さい駅", "男鹿市"]]);
    expect(parseStationOutlook(JSON.parse(JSON.stringify(file)))).toEqual(file);
  });

  test("駅の一覧が欠けた集計・県が欠けた集計・数でない値からは作らない", () => {
    expect(() => buildStationOutlook(prefectures, stations.slice(1))).toThrow("合わない");
    expect(() => buildStationOutlook(prefectures.slice(1), stations)).toThrow();
    expect(() => buildStationOutlook(prefectures.map((row) => ({ ...row, half: "不明" })), stations)).toThrow();
    expect(parseStationOutlook(null)).toBeNull();
  });
});
