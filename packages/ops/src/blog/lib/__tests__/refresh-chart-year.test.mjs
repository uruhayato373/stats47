import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { NATIONAL_AREA_CODE, to5DigitPrefCode } from "../../../../../area/mirror/prefectures.cjs";

import {
  alignBodyYear,
  alignWithDefinition,
  compareWithYear,
  findStaleSourceFields,
  findYearMentions,
  latestPartition,
  pearsonR,
  planChartRefresh,
  planScatterRefresh,
  planUnitScale,
  rebuildChartData,
  rebuildScatterData,
  rebuildScatterSource,
  rebuildSource,
  REBUILT_SCATTER_SOURCE_FIELDS,
} from "../refresh-chart-year.mjs";

// 図を最新年で取り直す判定。自動で作り直すのは fetch-ranking-data-r2.mjs の形の図だけで、
// 年を固定した図 (本文がその年そのものを主題にした図) と、形の違う図には触らない (推測で作り直すと値を捏造しうる) ことを固定する。
const rankingSource = { kind: "ranking", rankingKey: "dairy-cattle-count", year: "2018" };
const rankingData = {
  title: "乳用牛飼養頭数",
  subtitle: "2018年",
  unit: "頭",
  year: "2018",
  rankingKey: "dairy-cattle-count",
  palette: "blue",
  data: [
    { rank: 1, areaName: "北海道", pref: "北海道", value: 800, areaCode: "01000" },
    { rank: 2, areaName: "栃木県", pref: "栃木県", value: 50, areaCode: "09000" },
  ],
};
const partition2025 = {
  yearCode: "2025",
  values: [
    { areaCode: "09000", areaName: "栃木県", value: 55 },
    { areaCode: "01000", areaName: "北海道", value: 830 },
    { areaCode: "13000", areaName: "東京都", value: Number.NaN },
  ],
};

describe("latestPartition", () => {
  it("年の最も新しい partition を返し、値の無い partition は飛ばす", () => {
    const values = { partitions: [{ yearCode: "2024", values: [{}] }, { yearCode: "2025", values: [] }, { yearCode: "2020", values: [{}] }] };
    assert.equal(latestPartition(values).yearCode, "2024");
    assert.equal(latestPartition({ partitions: [] }), null);
  });
});

describe("planChartRefresh", () => {
  it("新しい年があり形が合えば取り直す", () => {
    assert.deepEqual(planChartRefresh({ source: rankingSource, data: rankingData, latestYear: "2025" }), {
      status: "refresh",
      fromYear: "2018",
      toYear: "2025",
    });
  });

  it("最新年なら取り直さない (年度コードも先頭 4 桁で比べる)", () => {
    assert.equal(planChartRefresh({ source: rankingSource, data: rankingData, latestYear: "2018100000" }).status, "current");
  });

  it("yearPinnedReason のある図は年が古くても触らない", () => {
    const plan = planChartRefresh({
      source: { ...rankingSource, yearPinnedReason: "2011 年の震災直後を主題にした図" },
      data: rankingData,
      latestYear: "2025",
    });
    assert.deepEqual(plan, { status: "pinned", reason: "2011 年の震災直後を主題にした図" });
  });

  it("ranking 以外の kind・年の無い図・形の違う data は手作業に回す", () => {
    assert.equal(planChartRefresh({ source: { kind: "scatter", xKey: "a", yKey: "b", year: "2018" }, data: {}, latestYear: "2025" }).status, "unsupported");
    assert.equal(planChartRefresh({ source: { ...rankingSource, year: "最新" }, data: rankingData, latestYear: "2025" }).status, "unsupported");
    const extraField = { ...rankingData, data: [{ ...rankingData.data[0], color: "#000" }] };
    assert.equal(planChartRefresh({ source: rankingSource, data: extraField, latestYear: "2025" }).status, "unsupported");
    assert.equal(planChartRefresh({ source: rankingSource, data: rankingData.data, latestYear: "2025" }).status, "unsupported");
    assert.equal(planChartRefresh({ source: null, data: rankingData, latestYear: "2025" }).status, "unsupported");
  });

  it("R2 に値が無い指標は取り直せない", () => {
    assert.equal(planChartRefresh({ source: rankingSource, data: rankingData, latestYear: null }).status, "no-data");
  });
});

describe("rebuildChartData", () => {
  it("最新年の値で行を作り直し、value 降順で rank を振り直す。表示用の項目は残す", () => {
    const { data, notes } = rebuildChartData(rankingData, partition2025, { fromYear: "2018", toYear: "2025" });
    assert.deepEqual(data.data, [
      { rank: 1, areaName: "北海道", pref: "北海道", value: 830, areaCode: "01000" },
      { rank: 2, areaName: "栃木県", pref: "栃木県", value: 55, areaCode: "09000" },
    ]);
    assert.equal(data.year, "2025");
    assert.equal(data.subtitle, "2025年");
    assert.equal(data.palette, "blue");
    assert.deepEqual(notes, []);
  });

  it("同じ値の県は同じ順位にし、次の県はその数だけ飛ばす", () => {
    const partition = {
      yearCode: "2025",
      values: [
        { areaCode: "05000", areaName: "秋田県", value: 141.4 },
        { areaCode: "06000", areaName: "山形県", value: 140.9 },
        { areaCode: "02000", areaName: "青森県", value: 141.4 },
      ],
    };
    const { data } = rebuildChartData(rankingData, partition, { fromYear: "2018", toYear: "2025" });
    assert.deepEqual(data.data.map((row) => row.rank), [1, 1, 3]);
  });

  it("タイルマップの行 (rank なし) は同じ項目だけで作り直す", () => {
    const map = { ...rankingData, data: [{ pref: "北海道", areaName: "北海道", value: 800 }] };
    const { data } = rebuildChartData(map, partition2025, { fromYear: "2018", toYear: "2025" });
    assert.deepEqual(data.data[0], { pref: "北海道", areaName: "北海道", value: 830 });
  });

  it("見出しの古い年は置き換え、別の年が残れば知らせる", () => {
    const titled = { ...rankingData, title: "乳用牛（2018年）", subtitle: "2016〜2018年" };
    const { data, notes } = rebuildChartData(titled, partition2025, { fromYear: "2018", toYear: "2025" });
    assert.equal(data.title, "乳用牛（2025年）");
    assert.deepEqual(notes, ["subtitle に別の年 (2016年) が残る"]);
  });
});

describe("rebuildSource / findYearMentions", () => {
  it("source.json の年を進め、取り直した元の年を残す", () => {
    assert.deepEqual(rebuildSource({ ...rankingSource, year: 2018 }, { fromYear: "2018", toYear: "2025" }, "T"), {
      ...rankingSource,
      year: 2025,
      fetchedAt: "T",
      refreshedFromYear: "2018",
    });
  });

  it("本文で古い年を書いた行を返す", () => {
    const md = "---\ntitle: 2018年の乳牛\n---\n\n北海道が1位です。\n2018年は800頭でした。";
    assert.deepEqual(findYearMentions(md, ["2018", "2018"]).map((m) => m.line), [2, 6]);
    assert.deepEqual(findYearMentions(md, []), []);
  });
});

describe("findStaleSourceFields", () => {
  it("取り直し後の source.json に元の年が残る欄を列挙し、作り直した年の欄は数えない", () => {
    const source = {
      kind: "ranking",
      rankingKey: "fishery-species-catch-bonito",
      year: "2023",
      refreshedFromYear: "2015",
      fetchedAt: "2026-10-21T00:00:00.000Z",
      coverage: "2015年は 39 県",
      supplementary: { tunaCorrelation: { year: 2015, r: 0.8 }, note: "20150 件は対象外" },
    };
    assert.deepEqual(findStaleSourceFields(source, "2015"), ["coverage", "supplementary.tunaCorrelation.year"]);
  });

  it("元の年が残っていなければ空", () => {
    assert.deepEqual(findStaleSourceFields({ kind: "ranking", year: "2023", refreshedFromYear: "2015" }, "2015"), []);
  });
});

// 散布図の取り直し (BLOG-REFRESH-DERIVED-SCATTER-01)。軸の指標と今の年は「今の点が R2 の値と一致するか」で決め、
// 一致しない図には触らない。取り直し先は両軸の最新の共通年 (無ければ軸ごとの最新年)。
const part = (year, rows) => ({
  yearCode: year,
  values: rows.map(([areaCode, areaName, value]) => ({ areaCode, areaName, value })),
});
const vacancy = {
  partitions: [
    part("2018", [["01000", "北海道", 13.51], ["02000", "青森県", 15.02], ["13000", "東京都", 10.63], [NATIONAL_AREA_CODE, "全国", 13.6]]),
    part("2023", [["01000", "北海道", 15.64], ["02000", "青森県", 16.72], ["13000", "東京都", 10.92]]),
  ],
};
const aging = {
  partitions: [
    part("2018", [["01000", "北海道", 31.9], ["02000", "青森県", 32.8], ["13000", "東京都", 23.1]]),
    part("2023", [["01000", "北海道", 33.0], ["02000", "青森県", 35.0], ["13000", "東京都", 22.8]]),
    part("2025", [["01000", "北海道", 33.6], ["02000", "青森県", 36.4]]),
  ],
};
const scatterValues = { "vacant-housing-rate": vacancy, "ratio-65-plus": aging };
// 2018 年の値を小数第 1 位に丸めて描いた図
const scatter2018 = {
  chartType: "scatter",
  title: "空き家率と65歳以上人口割合 (2018年)",
  xLabel: "空き家率(2018年)",
  xUnit: "％",
  yLabel: "65歳以上人口割合(2018年)",
  points: [
    { x: 13.5, y: 31.9, label: "北海道" },
    { x: 15.0, y: 32.8, label: "青森県" },
    { x: 10.6, y: 23.1, label: "東京都" },
  ],
};
const scatterSource = { kind: "scatter", xKey: "vacant-housing-rate", yKey: "ratio-65-plus", year: "2018", pearsonR: 0.9 };
const mixedYears = () => ({
  values: { "vacant-housing-rate": { partitions: [vacancy.partitions[0]] }, "ratio-65-plus": { partitions: aging.partitions.slice(1) } },
  data: {
    ...scatter2018,
    title: "空き家率(2018年)と65歳以上人口割合(2023年)",
    yLabel: "65歳以上人口割合(2023年)",
    points: [
      { x: 13.5, y: 33.0, label: "北海道" },
      { x: 15.0, y: 35.0, label: "青森県" },
      { x: 10.6, y: 22.8, label: "東京都" },
    ],
  },
});

describe("planScatterRefresh", () => {
  it("両軸の最新の共通年で取り直す (片方だけ新しい年があっても共通年を選ぶ)", () => {
    const plan = planScatterRefresh({ source: scatterSource, data: scatter2018, valuesByKey: scatterValues });
    assert.equal(plan.status, "refresh");
    assert.equal(plan.fromYear, "2018");
    assert.equal(plan.toYear, "2023");
    assert.deepEqual(plan.axes.y, { key: "ratio-65-plus", fromYear: "2018", toYear: "2023" });
  });

  it("derived-scatter の rankingKeys の順が逆でも、点の値の一致で x と y を決める", () => {
    const source = { kind: "derived-scatter", rankingKeys: ["ratio-65-plus", "vacant-housing-rate"], year: "2018" };
    const plan = planScatterRefresh({ source, data: scatter2018, valuesByKey: scatterValues });
    assert.equal(plan.status, "refresh");
    assert.equal(plan.axes.x.key, "vacant-housing-rate");
    assert.equal(plan.axes.y.key, "ratio-65-plus");
  });

  it("calculated は入力が 2 指標ならその 2 つ、3 つ以上なら years に書いた 2 指標を軸にする", () => {
    const two = {
      kind: "calculated",
      formula: "f",
      inputs: [
        { rankingKey: "vacant-housing-rate", year: "2018" },
        { rankingKey: "ratio-65-plus", year: "2018" },
      ],
    };
    assert.equal(planScatterRefresh({ source: two, data: scatter2018, valuesByKey: scatterValues }).status, "refresh");
    const many = {
      ...two,
      inputs: [...two.inputs, { rankingKey: "total-population", year: "2018" }],
      years: { "vacant-housing-rate": "2018", "ratio-65-plus": "2018" },
    };
    assert.equal(planScatterRefresh({ source: many, data: scatter2018, valuesByKey: scatterValues }).status, "refresh");
    const noAxes = { ...many, years: undefined };
    assert.equal(planScatterRefresh({ source: noAxes, data: scatter2018, valuesByKey: scatterValues }).status, "unsupported");
  });

  it("同じ指標の 2 つの年を比べる calculated は自動で取り直さない", () => {
    const source = {
      kind: "calculated",
      formula: "f",
      inputs: [
        { rankingKey: "ratio-65-plus", year: "2018" },
        { rankingKey: "ratio-65-plus", year: "2023" },
      ],
    };
    const plan = planScatterRefresh({ source, data: scatter2018, valuesByKey: scatterValues });
    assert.equal(plan.status, "unsupported");
    assert.match(plan.reason, /同じ指標/);
  });

  it("点の値が R2 のどの年とも一致しない図 (計算で作った軸) は手作業に回す", () => {
    const computed = { ...scatter2018, points: scatter2018.points.map((p) => ({ ...p, y: p.y * 2 })) };
    const plan = planScatterRefresh({ source: scatterSource, data: computed, valuesByKey: scatterValues });
    assert.equal(plan.status, "unsupported");
    assert.match(plan.reason, /一致しない/);
  });

  it("最新の共通年なら取り直さず、年を固定した図・R2 に無い指標・形の違う data も触らない", () => {
    const current = {
      ...scatter2018,
      points: [
        { x: 15.6, y: 33.0, label: "北海道" },
        { x: 16.7, y: 35.0, label: "青森県" },
        { x: 10.9, y: 22.8, label: "東京都" },
      ],
    };
    assert.equal(planScatterRefresh({ source: scatterSource, data: current, valuesByKey: scatterValues }).status, "current");
    const pinned = { ...scatterSource, yearPinnedReason: "2018 年を論じる" };
    assert.equal(planScatterRefresh({ source: pinned, data: scatter2018, valuesByKey: scatterValues }).status, "pinned");
    assert.equal(planScatterRefresh({ source: scatterSource, data: scatter2018, valuesByKey: { "ratio-65-plus": aging } }).status, "no-data");
    const extra = { ...scatter2018, points: scatter2018.points.map((p) => ({ ...p, color: "#000" })) };
    assert.equal(planScatterRefresh({ source: scatterSource, data: extra, valuesByKey: scatterValues }).status, "unsupported");
    const joined = { kind: "scatter", xKey: "a + b", yKey: "c", year: "2018" };
    assert.equal(planScatterRefresh({ source: joined, data: scatter2018, valuesByKey: scatterValues }).status, "unsupported");
  });

  it("共通年へそろえると今より古い年に戻る軸があれば、そろえずに軸ごとの最新年を使う (図を古くしない)", () => {
    // 空き家率は 2023 年まで、65 歳以上割合は 2025 年まである。今の図は x 2023 / y 2025 (vacant-housing-vs-aging と同じ形)
    const values = { "vacant-housing-rate": vacancy, "ratio-65-plus": aging };
    const data = {
      ...scatter2018,
      points: [
        { x: 15.6, y: 33.6, label: "北海道" },
        { x: 16.7, y: 36.4, label: "青森県" },
      ],
    };
    const plan = planScatterRefresh({ source: scatterSource, data, valuesByKey: values });
    assert.equal(plan.status, "current");
    assert.equal(plan.toYear, "x:2023/y:2025");
    assert.match(plan.reason, /古い年に戻る/);
  });

  it("共通年が無ければ軸ごとの最新年を使い、両方の年を toYear に出す", () => {
    const { values, data } = mixedYears();
    const plan = planScatterRefresh({ source: scatterSource, data, valuesByKey: values });
    assert.equal(plan.status, "refresh");
    assert.equal(plan.fromYear, "x:2018/y:2023");
    assert.equal(plan.toYear, "x:2018/y:2025");
  });
});

describe("rebuildScatterData / rebuildScatterSource", () => {
  it("相関の図 (軸を axes にだけ持つ) も取り直し、axes の年を新しい年にそろえる", () => {
    const correlation = {
      kind: "correlation",
      axes: { x: { metricKey: "vacant-housing-rate", year: "2018年", proof: "values" }, y: { metricKey: "ratio-65-plus", year: "2018年", proof: "values" } },
    };
    const plan = planScatterRefresh({ source: correlation, data: scatter2018, valuesByKey: scatterValues });
    assert.equal(plan.status, planScatterRefresh({ source: scatterSource, data: scatter2018, valuesByKey: scatterValues }).status);
    const rebuilt = rebuildScatterData(scatter2018, plan, scatterValues);
    const source = rebuildScatterSource(correlation, plan, { ...rebuilt, pointCount: 3 }, "T");
    assert.deepEqual([source.axes.x.year, source.axes.y.year], ["2023年", "2023年"]);
    assert.equal(source.axes.x.proof, "values");
  });

  it("取り直した年の値を元の図の桁に丸めて点を作り、見出しの年・相関係数を作り直す", () => {
    const plan = planScatterRefresh({ source: scatterSource, data: scatter2018, valuesByKey: scatterValues });
    const rebuilt = rebuildScatterData(scatter2018, plan, scatterValues);
    assert.deepEqual(rebuilt.data.points, [
      { x: 15.6, y: 33.0, label: "北海道" },
      { x: 16.7, y: 35.0, label: "青森県" },
      { x: 10.9, y: 22.8, label: "東京都" },
    ]);
    assert.equal(rebuilt.data.title, "空き家率と65歳以上人口割合 (2023年)");
    assert.equal(rebuilt.data.xLabel, "空き家率(2023年)");
    assert.equal(rebuilt.data.yLabel, "65歳以上人口割合(2023年)");
    assert.deepEqual(rebuilt.excluded, []);
    assert.deepEqual(rebuilt.notes, []);
    assert.ok(Math.abs(rebuilt.pearsonR - pearsonR(rebuilt.data.points)) < 1e-12);
    assert.notEqual(rebuilt.pearsonR, null);

    const source = rebuildScatterSource(scatterSource, plan, { ...rebuilt, pointCount: 3 }, "T");
    assert.equal(source.year, "2023");
    assert.equal(source.refreshedFromYear, "2018");
    assert.equal(source.pearsonR, rebuilt.pearsonR);
    assert.equal(source.pointCount, 3);
    assert.equal(source.excludedAreas, undefined);
  });

  it("「東京」のような都府県を落とした名前の図も照合し、同じ書き方で作り直す", () => {
    const short = { ...scatter2018, points: scatter2018.points.map((p) => ({ ...p, label: p.label === "北海道" ? p.label : p.label.slice(0, -1) })) };
    const plan = planScatterRefresh({ source: scatterSource, data: short, valuesByKey: scatterValues });
    assert.equal(plan.status, "refresh");
    const rebuilt = rebuildScatterData(short, plan, scatterValues);
    assert.deepEqual(rebuilt.data.points.map((p) => p.label), ["北海道", "青森", "東京"]);
  });

  it("略した「京都」を「京」にせず、京都府の値と照合する", () => {
    const kyotoValues = {
      "vacant-housing-rate": { partitions: [part("2018", [["13000", "東京都", 10.63], ["26000", "京都府", 12.84]]), part("2023", [["13000", "東京都", 10.92], ["26000", "京都府", 13.1]])] },
      "ratio-65-plus": { partitions: [part("2018", [["13000", "東京都", 23.1], ["26000", "京都府", 29.1]]), part("2023", [["13000", "東京都", 22.8], ["26000", "京都府", 29.8]])] },
    };
    const short = { ...scatter2018, points: [{ x: 10.6, y: 23.1, label: "東京" }, { x: 12.8, y: 29.1, label: "京都" }] };
    const plan = planScatterRefresh({ source: scatterSource, data: short, valuesByKey: kyotoValues });
    assert.equal(plan.status, "refresh");
    const rebuilt = rebuildScatterData(short, plan, kyotoValues);
    assert.deepEqual(rebuilt.data.points.map((p) => p.label), ["東京", "京都"]);
    assert.deepEqual(rebuilt.excluded, []);
  });

  it("軸の表示ラベルの calculated は指標として扱わない", () => {
    const source = { kind: "scatter", xKey: "vacant-housing-rate", yKey: "calculated", year: "2018" };
    assert.equal(planScatterRefresh({ source, data: scatter2018, valuesByKey: scatterValues }).status, "unsupported");
  });

  it("軸ごとに年が違うときは見出しの年を軸ごとに置き換え、値の無い県は除外県として source.json に残す", () => {
    const { values, data } = mixedYears();
    const calculated = {
      kind: "calculated",
      formula: "2023年の値で r を計算",
      inputs: [
        { rankingKey: "vacant-housing-rate", year: "2018" },
        { rankingKey: "ratio-65-plus", year: "2023" },
      ],
    };
    const plan = planScatterRefresh({ source: calculated, data, valuesByKey: values });
    const rebuilt = rebuildScatterData(data, plan, values);
    assert.equal(rebuilt.data.title, "空き家率(2018年)と65歳以上人口割合(2025年)");
    assert.deepEqual(rebuilt.excluded, ["東京都"]);
    assert.equal(rebuilt.data.points.length, 2);
    const source = rebuildScatterSource(calculated, plan, { ...rebuilt, pointCount: 2 }, "T");
    assert.deepEqual(source.inputs.map((i) => i.year), ["2018", "2025"]);
    assert.deepEqual(source.excludedAreas, ["東京都"]);
    assert.equal(source.expectedPointCount, 2);
    assert.equal(source.year, "x:2018/y:2025");
    // 計算式の文章は作り直さないので、古い年の残りとして手作業に出る
    assert.deepEqual(findStaleSourceFields(source, "2023", REBUILT_SCATTER_SOURCE_FIELDS), ["formula"]);
  });
});

// 書き直しで年を進めた記事が「前年は何位だったか」を R2 の全年の値から持てること (BLOG-DATA-PRIOR-YEAR-KEEP-01)。
// 元の年の値を data JSON に写さないので、比較は values.json の 2 つの partition から毎回作る。
describe("compareWithYear", () => {
  const values = {
    partitions: [
      {
        yearCode: "2024000000",
        values: [
          { areaCode: "01000", areaName: "北海道", value: 30 },
          { areaCode: "13000", areaName: "東京都", value: 20 },
          { areaCode: "27000", areaName: "大阪府", value: 10 },
          { areaCode: NATIONAL_AREA_CODE, areaName: "全国", value: 60 },
        ],
      },
      {
        yearCode: "2025000000",
        values: [
          { areaCode: "01000", areaName: "北海道", value: 15 },
          { areaCode: "13000", areaName: "東京都", value: 25 },
          { areaCode: "27000", areaName: "大阪府", value: 25 },
          { areaCode: "47000", areaName: "沖縄県", value: 5 },
        ],
      },
    ],
  };

  it("元の年と新しい年の順位を県ごとに並べ、同じ値は同じ順位にする", () => {
    const result = compareWithYear(values, "2024", "2025");
    assert.equal(result.fromYear, "2024");
    assert.equal(result.toYear, "2025");
    assert.deepEqual(
      result.rows.map((r) => [r.areaName, r.previousRank, r.rank, r.rankChange]),
      [
        ["東京都", 2, 1, 1],
        ["大阪府", 3, 1, 2],
        ["北海道", 1, 3, -2],
      ],
    );
    assert.equal(result.rows.find((r) => r.areaName === "北海道").previousValue, 30);
  });

  it("全国の行と片方の年にしか無い県は比べない", () => {
    const names = compareWithYear(values, "2024", "2025").rows.map((r) => r.areaName);
    assert.ok(!names.includes("全国"));
    assert.ok(!names.includes("沖縄県"));
  });

  it("どちらかの年が R2 に無ければ null", () => {
    assert.equal(compareWithYear(values, "2023", "2025"), null);
    assert.equal(compareWithYear(null, "2024", "2025"), null);
  });
});

// 図の単位と R2 の単位が違うと、数字だけを写すと桁のずれた図になる (2026-12-26 に dual-income-reversal で、
// 図は千円・R2 は円のまま 1,000 倍の値が入った)。換算できれば換算し、できなければその図を作らないことを固定する。
describe("planUnitScale (図と R2 の単位)", () => {
  const chart = (unit, values) => ({
    unit,
    data: values.map(([areaName, value], i) => ({ rank: i + 1, areaName, value, areaCode: to5DigitPrefCode(i + 1) })),
  });
  const part = (yearCode, unit, values) => ({
    yearCode,
    values: values.map(([areaName, value], i) => ({ areaName, value, unit, areaCode: to5DigitPrefCode(i + 1) })),
  });

  it("千円の図に円の値を入れるときは 1/1000 に換算し、順位は換算前の値で付ける", () => {
    const data = chart("千円", [["甲県", 500], ["乙県", 400]]);
    const from = part("2024", "円", [["甲県", 500000], ["乙県", 400000]]);
    const to = part("2025", "円", [["甲県", 610400], ["乙県", 610300]]);
    const scale = planUnitScale({ data, fromPartition: from, toPartition: to });
    assert.deepEqual(scale, { ok: true, from: 0.001, to: 0.001 });
    const next = rebuildChartData(data, to, { fromYear: "2024", toYear: "2025", factor: scale.to }).data;
    assert.deepEqual(next.data.map((r) => [r.rank, r.value]), [[1, 610], [2, 610]]);
    assert.equal(next.unit, "千円");
  });

  it("換算できない単位の組み合わせは失敗にする", () => {
    const data = chart("人", [["甲県", 500], ["乙県", 400]]);
    const from = part("2024", "件", [["甲県", 500], ["乙県", 400]]);
    const to = part("2025", "人口千対", [["甲県", 5], ["乙県", 4]]);
    const scale = planUnitScale({ data, fromPartition: from, toPartition: to });
    assert.equal(scale.ok, false);
    assert.match(scale.reason, /単位/);
  });

  it("表記だけの違いで値が一致する図は、そのまま取り直す", () => {
    const data = chart("（人）", [["甲県", 1.6], ["乙県", 1.5]]);
    const from = part("2023", "", [["甲県", 1.6], ["乙県", 1.5]]);
    const to = part("2024", "", [["甲県", 1.54], ["乙県", 1.46]]);
    assert.deepEqual(planUnitScale({ data, fromPartition: from, toPartition: to }), { ok: true, from: 1, to: 1 });
  });

  it("単位の表記が同じでも、図の値が R2 の値と桁で合わなければ失敗にする", () => {
    const data = chart("円", [["甲県", 500], ["乙県", 400]]);
    const from = part("2024", "円", [["甲県", 500000], ["乙県", 400000]]);
    const to = part("2025", "円", [["甲県", 510000], ["乙県", 410000]]);
    assert.equal(planUnitScale({ data, fromPartition: from, toPartition: to }).ok, false);
  });

  it("比較表も図の単位で返す", () => {
    const values = { partitions: [part("2024", "円", [["甲県", 500000]]), part("2025", "円", [["甲県", 610000]])] };
    const rows = compareWithYear(values, "2024", "2025", { from: 0.001, to: 0.001 }).rows;
    assert.deepEqual([rows[0].previousValue, rows[0].value], [500, 610]);
  });
});

describe("散布図の軸の単位が年で変わるとき", () => {
  const values = (unit2025, v2025) => ({
    partitions: [
      { yearCode: "2024", values: [1, 2, 3].map((i) => ({ areaCode: to5DigitPrefCode(i), areaName: `県${i}県`, value: i * 1000, unit: "円" })) },
      { yearCode: "2025", values: [1, 2, 3].map((i) => ({ areaCode: to5DigitPrefCode(i), areaName: `県${i}県`, value: v2025(i), unit: unit2025 })) },
    ],
  });
  const other = {
    partitions: ["2024", "2025"].map((yearCode) => ({
      yearCode,
      values: [1, 2, 3].map((i) => ({ areaCode: to5DigitPrefCode(i), areaName: `県${i}県`, value: i + Number(yearCode === "2025"), unit: "人" })),
    })),
  };
  const data = { title: "甲と乙（2024年）", points: [1, 2, 3].map((i) => ({ label: `県${i}県`, x: i * 1000, y: i })) };
  const source = { kind: "scatter", xKey: "a-metric", yKey: "b-metric" };

  it("換算できれば元の図の単位へそろえる", () => {
    const valuesByKey = { "a-metric": values("千円", (i) => i * 2), "b-metric": other };
    const plan = planScatterRefresh({ source, data, valuesByKey });
    assert.equal(plan.status, "refresh");
    assert.deepEqual(rebuildScatterData(data, plan, valuesByKey).data.points.map((p) => p.x), [2000, 4000, 6000]);
  });

  it("換算できなければ失敗にする", () => {
    const valuesByKey = { "a-metric": values("人", (i) => i * 2), "b-metric": other };
    const plan = planScatterRefresh({ source, data, valuesByKey });
    assert.equal(plan.status, "unit-mismatch");
  });
});

describe("取り直した図を指標の定義にそろえる", () => {
  const supplement = { years: [2025], statsDataId: "0004065933", name: "国勢調査" };
  const data = { title: "従属人口指数", subtitle: "2025年度", source: "社会・人口統計体系" };

  it("年の区切りと、年を限って別の表から取る出典を直す", () => {
    const next = alignWithDefinition(data, { yearFormat: "calendar", supplements: [supplement] }, "2025");
    assert.equal(next.subtitle, "2025年");
    assert.equal(next.source, "国勢調査");
  });

  it("補う表を使わない年の出典は変えない", () => {
    const next = alignWithDefinition({ ...data, subtitle: "2023年" }, { yearFormat: "fiscal", supplements: [supplement] }, "2023");
    assert.equal(next.subtitle, "2023年度");
    assert.equal(next.source, "社会・人口統計体系");
  });

  it("e-Stat に載らない決算カードの年は、e-Stat の総称も直す", () => {
    const card = { years: [2024], statsDataId: null, name: "総務省「都道府県決算カード」" };
    const next = alignWithDefinition({ ...data, source: "e-Stat（政府統計の総合窓口）" }, { yearFormat: "fiscal", supplements: [card] }, "2024");
    assert.equal(next.source, "総務省「都道府県決算カード」");
  });
});

// 図の年の書き方を定義に合わせたとき、本文だけが元の書き方で残ると、読者には図と本文が別の年に見える。
describe("alignBodyYear", () => {
  const fiscal = { year: "2023", yearFormat: "fiscal" };
  it("図の年だけをそろえ、ほかの年・月日・調査の名前・パス・タグは変えない", () => {
    assert.equal(alignBodyYear("2023年の値と2022年の値", fiscal), "2023年度の値と2022年の値");
    for (const kept of ["2023年度の値", "2023年10月1日", "2023年経済センサス", "(data/a-2023年.svg)", "  - 2023年"]) {
      assert.equal(alignBodyYear(kept, fiscal), kept);
    }
    assert.equal(alignBodyYear("2023年度の値、2023年度末", { year: "2023", yearFormat: "calendar" }), "2023年の値、2023年度末");
  });
  it("base を渡すと、その図のある節だけを直す", () => {
    const body = "## A\n![x](data/a.svg)\n2023年\n## B\n![x](data/b.svg)\n2023年\n";
    assert.equal(alignBodyYear(body, { ...fiscal, base: "a" }), body.replace("2023年", "2023年度"));
  });
});
