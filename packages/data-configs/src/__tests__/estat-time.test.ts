/**
 * time 軸なし表の年補完 (2026-07-31)。
 *
 * 元の欠陥は `v["@time"].slice(0,4)` の TypeError で、失敗メッセージから原因が
 * 一切読み取れなかった。全 PASS はゲートが何も見ていない状態と区別がつかないので、
 * 補完する側・補完しない側・失敗する側の 3 方向を固定する。
 */
import { describe, expect, it } from "vitest";

import { fillMissingTimeFromSurveyDate, fillMissingTimeFromYearAxis, resolvePopulationYearTimeCodes, resolveSerialTimeCodes } from "../estat-time";

describe("fillMissingTimeFromYearAxis", () => {
  const axis = (id: string, name: string, ...names: string[]) => ({ "@id": id, "@name": name, CLASS: names.map((n) => ({ "@code": n.slice(0, 4), "@name": n })) });
  it("調査年度の分類軸から年を採り、年の軸が決まらない表には触れない", () => {
    const row = () => [{ "@cat03": "2025", "@cat01": "100" } as Record<string, string>];
    expect(fillMissingTimeFromYearAxis(row(), [axis("cat01", "種類", "計"), axis("cat03", "調査年度", "2025年度")])[0]!["@time"]).toBe("2025000000");
    expect(fillMissingTimeFromYearAxis(row(), [axis("cat03", "調査年度", "2025年度", "計")])[0]!["@time"]).toBeUndefined();
    expect(fillMissingTimeFromYearAxis(row(), [axis("cat01", "年度", "2024年度"), axis("cat03", "調査年度", "2025年度")])[0]!["@time"]).toBeUndefined();
  });
});

describe("fillMissingTimeFromSurveyDate", () => {
  it("★@time が無い値を SURVEY_DATE の年で埋める", () => {
    // 実測: 漁業センサス 0003262285 は CLASS_OBJ が tab/cat01/area のみで time 軸を持たない
    const values: Array<{ "@area": string; $: string; "@time"?: string }> = [
      { "@area": "01000", $: "322" },
      { "@area": "02000", $: "10" },
    ];
    fillMissingTimeFromSurveyDate(values, { SURVEY_DATE: "200301-200312" }, "0003262285");
    expect(values.map((v) => v["@time"])).toEqual(["2003000000", "2003000000"]);
  });

  it("既に @time を持つ値は書き換えない (通常の表を壊さない)", () => {
    const values = [{ "@time": "2020000000" }, { "@time": "2021000000" }];
    fillMissingTimeFromSurveyDate(values, { SURVEY_DATE: "199901-199912" }, "x");
    expect(values.map((v) => v["@time"])).toEqual(["2020000000", "2021000000"]);
  });

  it("欠けている値だけを埋める (混在)", () => {
    const values: Array<{ "@time"?: string }> = [{ "@time": "2020000000" }, {}];
    fillMissingTimeFromSurveyDate(values, { SURVEY_DATE: "200301-200312" }, "x");
    expect(values.map((v) => v["@time"])).toEqual(["2020000000", "2003000000"]);
  });

  it("★SURVEY_DATE から年を決められなければ throw (推測しない)", () => {
    for (const bad of [undefined, null, "", "不明", 12, {}]) {
      expect(() => fillMissingTimeFromSurveyDate([{}], { SURVEY_DATE: bad }, "0003262285"), String(bad)).toThrow(
        /SURVEY_DATE からも年を決められません/,
      );
    }
  });

  it("SURVEY_DATE が壊れていても、埋める必要が無ければ throw しない", () => {
    const values = [{ "@time": "2020000000" }];
    expect(() => fillMissingTimeFromSurveyDate(values, { SURVEY_DATE: undefined }, "x")).not.toThrow();
  });

  it("mutation: 年を config 由来にすると出典と違う年で配信される", () => {
    // config.years=2018 / 表は 2003 年調査。config を年の根拠にした場合の姿を固定しておく
    const fromConfig = (configYear: number) => `${configYear}000000`;
    expect(fromConfig(2018)).toBe("2018000000");
    const values: Array<{ "@time"?: string }> = [{}];
    fillMissingTimeFromSurveyDate(values, { SURVEY_DATE: "200301-200312" }, "0003262285");
    expect(values[0]["@time"]).toBe("2003000000");
    expect(values[0]["@time"]).not.toBe(fromConfig(2018));
  });
});

describe("resolveSerialTimeCodes", () => {
  // 実測: 国民生活基礎調査 0002041072 の時間軸
  const axes = [{ "@id": "time", CLASS: { "@code": "15", "@name": "2022年(令和4年)" } }];

  it("★通し番号の時間コードを、時間軸の名称の年に直す", () => {
    const values = [{ "@time": "15" }];
    resolveSerialTimeCodes(values, axes, "0002041072");
    expect(values[0]["@time"]).toBe("2022000000");
  });

  it.each([["平成２８年", "2016"], ["令和元年", "2019"]])("和暦の名称 %s も西暦に直す", (name, year) => {
    // 実測: 国民生活基礎調査 0003201649 は code=10 / name=平成２８年
    const values = [{ "@time": "10" }];
    resolveSerialTimeCodes(values, [{ "@id": "time", CLASS: { "@code": "10", "@name": name } }], "0003201649");
    expect(values[0]["@time"]).toBe(`${year}000000`);
  });

  it("年で始まるコードは名称に関係なく書き換えない", () => {
    const values = [{ "@time": "2020100000" }];
    resolveSerialTimeCodes(values, axes, "x");
    expect(values[0]["@time"]).toBe("2020100000");
  });

  it("「計」だけの名称は調査の期間が 1〜12 月の表だけその年とし、月の行は年計だけを採る指定で落とす", () => {
    // 実測: 青果物卸売市場調査 0004044428 は code=10 / name=計 と、2024000101 / 2024年1月 が並ぶ
    const cls = [{ "@id": "time", CLASS: [{ "@code": "10", "@name": "年計" }, { "@code": "000101", "@name": "１月" }] }];
    const rows = () => [{ "@time": "10" }, { "@time": "000101" }];
    const year = { tableInf: { SURVEY_DATE: "202401-202412" }, annualOnly: true };
    expect(resolveSerialTimeCodes(rows(), cls, "x", year)).toEqual([{ "@time": "2024000000" }]);
    expect(() => resolveSerialTimeCodes(rows(), cls, "x", { ...year, tableInf: { SURVEY_DATE: "202404-202503" } })).toThrow(/年を決められません/);
    expect(() => resolveSerialTimeCodes(rows(), cls, "x", { ...year, annualOnly: false })).toThrow(/年を決められません/);
  });

  it("元号の年で始まる 8 桁のコード (27000000 = 平成27年) を西暦 2700 年と読まない", () => {
    // 実測: 商業動態統計 0003147420。年度と月は年計ではないので落とす
    const cls = [{ "@id": "time", CLASS: [{ "@code": "27000000", "@name": "平成27年" }, { "@code": "26010000", "@name": "平成26年度" }, { "@code": "27000101", "@name": "平成27年1月" }] }];
    const rows = [{ "@time": "27000000" }, { "@time": "26010000" }, { "@time": "27000101" }];
    expect(resolveSerialTimeCodes(rows, cls, "x", { annualOnly: true })).toEqual([{ "@time": "2015000000" }]);
  });

  it("★名称から年を読めなければ throw (推測しない)", () => {
    for (const bad of [undefined, [], [{ "@id": "time", CLASS: { "@code": "15", "@name": "第15回" } }]]) {
      expect(() => resolveSerialTimeCodes([{ "@time": "15" }], bad, "x")).toThrow(/年を決められません/);
    }
  });
});

describe("resolvePopulationYearTimeCodes", () => {
  it("前年10月から当年9月までの期間は終わりの年の値とし、暦年や半端な期間はそのまま返す", () => {
    const cls = [{ "@id": "time", CLASS: [
      { "@code": "2020001011", "@name": "2020年10月～2021年9月" },
      { "@code": "2015000000", "@name": "2015年" },
      { "@code": "2002000208", "@name": "2002年8月～2003年1月" },
    ] }];
    const rows = ["2020001011", "2015000000", "2002000208"].map((t) => ({ "@time": t }));
    expect(resolvePopulationYearTimeCodes(rows, cls).map((v) => v["@time"])).toEqual(["2021000000", "2015000000", "2002000208"]);
    expect(resolvePopulationYearTimeCodes([{ "@time": "2015000000" }], undefined)).toEqual([{ "@time": "2015000000" }]);
  });
});

describe("resolveSerialTimeCodes の全年の合計", () => {
  it("全部の年を足した「合計」の行は落とし、年の行は残す (大気汚染防止法施行状況調査)", () => {
    const cls = [{ "@id": "time", CLASS: [{ "@code": "9000000000", "@name": "合計" }, { "@code": "2016100000", "@name": "2016年度" }] }];
    const rows = [{ "@time": "9000000000" }, { "@time": "2016100000" }];
    expect(resolveSerialTimeCodes(rows, cls, "0003363360").map((v) => v["@time"])).toEqual(["2016100000"]);
  });
});
