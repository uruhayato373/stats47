import { describe, expect, it } from "vitest";

import { buildAllBasesCsv, buildSingleSeriesCsv, type CsvCitation } from "../build-download-csv";

const row = { metricKey: "total-population", areaType: "prefecture" as const };
const values: Parameters<typeof buildSingleSeriesCsv>[0] = [
  { ...row, areaCode: "13000", areaName: "東京都", yearCode: "2025100000", yearName: "2025年", value: 100, unit: "人", rank: 1 },
  { ...row, areaCode: "01000", areaName: "北海道", yearCode: "2025100000", yearName: "2025年", value: 50, unit: "人", rank: 2 },
];

const ssds: CsvCitation = {
  title: "総人口",
  attribution: {
    compilation: { name: "社会・人口統計体系", url: "https://www.stat.go.jp/data/ssds/index.htm" },
    originalSurveys: [{ id: "population-estimates", name: "人口推計" }, { id: "census", name: "国勢調査報告" }],
  },
  dataSourceId: "estat",
  pageUrl: "https://stats47.jp/ranking/total-population",
  createdOn: "2026-10-21",
};

describe("download CSV citation", () => {
  it("列見出しを先頭に保ち、表の後に出典・加工・掲載ページ・作成日を置く", () => {
    const lines = buildSingleSeriesCsv(values, ssds).replace(/^﻿/, "").split("\n");
    expect(lines[0]).toBe("都道府県コード,都道府県名,2025年");
    expect(lines.slice(3)).toEqual([
      "",
      "指標,総人口",
      "出典,社会・人口統計体系（https://www.stat.go.jp/data/ssds/index.htm）（原典: 人口推計・国勢調査報告）",
      "統計の取得元,政府統計の総合窓口(e-Stat)（https://www.e-stat.go.jp/）",
      "加工,上記の統計を stats47（https://stats47.jp/）が加工して作成。人口・面積当たりの値は stats47 が算出",
      "掲載ページ,https://stats47.jp/ranking/total-population",
      "作成日,2026-10-21",
    ]);
  });

  it("全基準まとめの CSV にも同じ表記が付き、出典が分からなければ掲載ページを指す", () => {
    const csv = buildAllBasesCsv([{ basisKey: "original", basisLabel: "総数", values }], {
      pageUrl: "https://stats47.jp/ranking/x",
      createdOn: "2026-10-21",
    });
    expect(csv).toContain("\n\n出典,掲載ページの出典欄を参照\n加工,");
    expect(csv).not.toContain("統計の取得元");
  });

  it("出典を渡さない呼び出しは従来どおり表だけを返す", () => {
    expect(buildSingleSeriesCsv(values)).not.toContain("出典");
  });

  it("参考値は表に値を残し、順位から外したことと推計の人数を表の後ろで名指しする (RANKING-DOWNLOAD-PARITY-01)", () => {
    const withReference = [
      ...values,
      { ...row, areaCode: "03000", areaName: "岩手県", yearCode: "2025100000", yearName: "2025年", value: 30, unit: "人", rank: null, reference: true as const, sampleCount: 0 },
    ];
    const csv = buildSingleSeriesCsv(withReference, {
      ...ssds,
      series: [{ label: "総数", values: withReference, computed: false }],
    });
    expect(csv).toContain("\n03000,岩手県,30\n");
    expect(csv).toContain("\n単位,人\n参考値,2025年 岩手県（推計0人。推計の人数が少ないため順位から外した値）\n");
  });

  it("別の指標の公表値を並べた列は、単位と、元指標と違う出典を系列の名前付きで書く", () => {
    const published = values.map((v) => ({ ...v, unit: "所", value: 1 }));
    const csv = buildAllBasesCsv(
      [{ basisKey: "original", basisLabel: "総数", values }, { basisKey: "x-per-1000", basisLabel: "人口千人当たり", values: published }],
      {
        ...ssds,
        series: [
          { label: "総数", values, computed: false },
          { label: "面積100km²当たり", values, computed: true },
          { label: "人口千人当たり", values: published, computed: false, source: { source: { name: "医療施設調査", url: "https://example.com/" } } },
        ],
      },
    );
    expect(csv.split("\n")[0]).toContain("総数_2025年,人口千人当たり_2025年");
    expect(csv).toContain("単位,総数: 人、面積100km²当たり: 人、人口千人当たり: 所");
    expect(csv).toContain("出典（人口千人当たり）,医療施設調査（https://example.com/）");
    expect(csv).toContain("「面積100km²当たり」の値は stats47 が算出");
    expect(csv).not.toContain("「人口千人当たり」の値は");
  });

  it("家計調査の表は見出しを県庁所在市名にできる", () => {
    expect(buildSingleSeriesCsv(values, undefined, "県庁所在市名")).toContain("都道府県コード,県庁所在市名,2025年");
  });

  it("全基準まとめの列見出しは、その系列自身の年の呼び方で書く (暦年の列を「年度」にしない)", () => {
    const row = (yearName: string) => ({ areaCode: "13000", areaName: "東京都", yearCode: "2023100000", yearName, value: 1, unit: "件", rank: 1 });
    const csv = buildAllBasesCsv([
      { basisKey: "original", basisLabel: "総数", values: [row("2023年")] },
      { basisKey: "per-km", basisLabel: "1kmあたり", values: [row("2023年度")] },
    ] as never);
    expect(csv.split("\n")[0]).toContain("総数_2023年,1kmあたり_2023年度");
  });
});
