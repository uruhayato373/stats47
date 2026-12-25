import { describe, expect, it } from "vitest";
import { fetchPrefectures } from "@stats47/area";

import { findNationalClaimErrors, type NationalClaimInput } from "../national-claim-audit";

/**
 * 守る意図 (2026-12-24): 公開中の約 3,700 件に、平均を 1,000 分の 1 で書いた文・平均を上回る県数の数え違い・
 * 率を県どうしで足した文などが約 340 件残っていた。審査モデルは見落とすので、観測値と機械で照合する。
 * 読み取れない文を誤りにすると検査が使われなくなるため、正しい文を通すことも同じ重さで固定する。
 */
// 1位 北海道 4,700千円 … 47位 沖縄県 100千円。平均 2,400千円 (上回る 23・下回る 23・同じ 1)
const allPrefectures = fetchPrefectures().map((p, i) => ({ areaName: p.prefName, rank: i + 1, value: (47 - i) * 100 }));
const input: NationalClaimInput = { allPrefectures, average: 2400, unit: "千円", display: { unit: "万円", factor: 0.1 } };
const kinds = (text: string, over: Partial<NationalClaimInput> = {}) =>
  findNationalClaimErrors(text, { ...input, ...over }).map((e) => e.kind);

describe("findNationalClaimErrors", () => {
  it("順位と県の組が違えば拾い、正しい組と「1位のAは2位のBの2倍」は通す", () => {
    expect(kinds("2位は岩手県です。")).toEqual(["rank"]);
    expect(kinds("東京都は12位です。")).toEqual(["rank"]);
    expect(kinds("最下位は鹿児島県です。")).toEqual(["rank"]);
    expect(kinds("2位は青森県、東京都は13位、最下位は沖縄県です。")).toEqual([]);
    expect(kinds("1位の北海道は2位の青森県を上回ります。")).toEqual([]);
    expect(kinds("東北の中では、2位は岩手県です。")).toEqual([]);
  });

  it("県の値は、書いた桁の丸めと位取りを許して照合する", () => {
    expect(kinds("1位は北海道で、470万円です。最も少ないのは沖縄県で、10.0万円です。")).toEqual([]);
    expect(kinds("1位は北海道で、4,700千円です。")).toEqual([]);
    expect(kinds("1位は北海道で、480万円です。")).toEqual(["value"]);
    expect(kinds("上位3道県の合計は、北海道、青森県、岩手県で1,380万円になります。")).toEqual([]);
  });

  it("平均の桁を取り違えた文を拾い、位を重ねた正しい数は通す", () => {
    const yen = { average: 172_377_900, unit: "千円", display: { unit: "億円", factor: 0.00001 } };
    expect(kinds("47都道府県の単純平均は約1億7,238万円です。", yen)).toEqual(["average"]);
    expect(kinds("47都道府県の単純平均は約1,723億7,790万円です。", yen)).toEqual([]);
    expect(kinds("47都道府県の単純平均は1,723.8億円です。", yen)).toEqual([]);
    expect(kinds("47都道府県の単純平均は1日あたり300円です。", yen)).toEqual([]);
  });

  it("平均を上回る数・下回る数を照合し、分母の47は数と読まない", () => {
    expect(kinds("平均を上回るのは23都道府県、下回るのは23府県です。")).toEqual([]);
    expect(kinds("平均を上回るのは23都道府県、下回る県は20県です。")).toEqual(["count"]);
    expect(kinds("平均を上回るのは47都道府県中23都道府県です。")).toEqual([]);
    expect(kinds("平均を上回るのは20県前後にとどまります。")).toEqual([]);
  });

  it("1位と最下位の差を照合し、単位の抜けも拾う", () => {
    expect(kinds("1位の北海道は最下位の沖縄県の47倍で、差は460万円です。")).toEqual([]);
    expect(kinds("1位の北海道は最下位の沖縄県の47倍で、差は400万円です。")).toEqual(["gap"]);
    expect(kinds("最大値と最小値の差は4,600で、最大値は最小値の47倍です。")).toEqual(["unit-missing"]);
  });

  it("上位の割合を照合し、率を足した文は率の指標でだけ拾う", () => {
    expect(kinds("上位5都道府県の合計は全体の約20%です。")).toEqual([]);
    expect(kinds("上位5都道府県の合計は全体の約36%です。")).toEqual(["share"]);
    expect(kinds("上位5都県の値の合計は434.8%で、全体の約11.78%です。", { unit: "％", display: null })).toEqual(["rate-sum"]);
  });

  it("地方ごとの県数を照合する", () => {
    expect(kinds("四国は4県すべてが平均を下回ります。関東は7都県のうち7都県が平均を上回ります。")).toEqual([]);
    expect(kinds("関東は7都県のうち5都県が平均を上回ります。")).toEqual(["region-count"]);
    expect(kinds("上位10都道府県には関東から4県が入っています。")).toEqual(["region-count"]);
    expect(kinds("上位10都道府県のうち8都府県を関東・近畿・中部地方が占めます。")).toEqual([]);
    expect(kinds("四国では47都道府県の単純平均を上回る県がありません。")).toEqual([]);
  });

  it("本文か観測値が無ければ何も返さない", () => {
    expect(findNationalClaimErrors(null, input)).toEqual([]);
    expect(kinds("2位は岩手県です。", { allPrefectures: [] })).toEqual([]);
  });

  it("単位が年・倍の指標で、西暦と県どうしの比を値と読まない", () => {
    const years = { unit: "年", display: null };
    expect(kinds("1位は北海道で、2022年は4,700年です。", years)).toEqual([]);
    expect(kinds("1位は北海道で、4,800年です。", years)).toEqual(["value"]);
    const times = { unit: "倍", display: null };
    expect(kinds("1位の北海道が最下位の沖縄県の47倍です。", times)).toEqual([]);
    expect(kinds("1位の北海道が最下位の沖縄県の30倍です。", times)).toEqual(["value"]);
  });

  it("基本の単位と違う単位で表示する指標は、表示の値と照合する (kW の指標を MW で書いた正しい文が止まり、1,000 倍の誤りが通っていた)", () => {
    const power = { unit: "kW", display: { unit: "MW", factor: 0.001 } };
    expect(kinds("1位は北海道で、4.7MWです。1位の北海道と最下位の沖縄県の差は4.6MWです。47都道府県の単純平均は2.4MWです。", power)).toEqual([]);
    expect(kinds("1位は北海道で、4,700MWです。", power)).toEqual(["value"]);
    expect(kinds("1位は北海道で、4,700kWです。", power)).toEqual([]);
  });
});
