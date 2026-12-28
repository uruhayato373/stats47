import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@stats47/logger/server", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock("@stats47/stats-r2", () => ({ readStatsValues: vi.fn() }));
vi.mock("../../repositories/ranking-item", () => ({ readRankingItemFromR2: vi.fn() }));
vi.mock("@stats47/stats-r2/readers", () => ({ readStatsValues: vi.fn() }));
vi.mock("@stats47/r2-storage/server", () => ({
  assertR2WriteAllowed: vi.fn(),
  carryTimestamp: vi.fn(),
  writeR2Staging: vi.fn(),
  readPublishedSnapshot: vi.fn(),
  fetchFromR2AsJson: vi.fn(),
}));

import { fetchFromR2AsJson } from "@stats47/r2-storage/server";
import { readStatsValues } from "@stats47/stats-r2";
import { ok, unwrap } from "@stats47/types";

import { readRankingItemFromR2 } from "../../repositories/ranking-item";
import { listRankingValuesAllYears } from "../../repositories/ranking-value";
import { getRankingDownloadSeries } from "../../services/get-ranking-download-series";
import { buildPartitions } from "../generate-ranking-values";

/**
 * DATA-WAGE-TEACHER-COVERAGE-01 (2026-11-14 オーナー決定): 推計 10 人未満の県・年は順位から外して参考値にする。
 * 2021 年の小中学校教員の年収では、岩手県の推計の労働者数が 0 人で 39 位に入っていた。
 */
const row = (areaCode: string, areaName: string, value: number, extra: Record<string, unknown>) => ({
  areaCode, areaName, yearCode: "2021", yearName: "2021年", value, unit: "万円", ...extra,
});

describe("buildPartitions の参考値", () => {
  it("推計の人数が下限未満の行は順位に入れず、参考値として別に配る", () => {
    const rows = [
      row("23000", "愛知県", 800, { rank: 1, sampleCount: 2400 }),
      row("13000", "東京都", 700, { rank: 2, sampleCount: 3100 }),
      row("03000", "岩手県", 650, { rank: null, sampleCount: 0, reference: true }),
    ];
    const [partition] = buildPartitions("school-teacher-annual-income", rows, "all");
    expect(partition?.values.map((v) => [v.areaCode, v.rank, v.sampleCount])).toEqual([
      ["23000", 1, 2400],
      ["13000", 2, 3100],
    ]);
    expect(partition?.count).toBe(2);
    expect(partition?.referenceValues).toEqual([
      expect.objectContaining({ areaCode: "03000", areaName: "岩手県", value: 650, sampleCount: 0 }),
    ]);
  });

  it("正典が順位を持たない年に順位を導くときも、参考値の県を数えない", () => {
    const rows = [
      row("03000", "岩手県", 900, { sampleCount: 5, reference: true }),
      row("23000", "愛知県", 800, { sampleCount: 2400 }),
      row("13000", "東京都", 700, { sampleCount: 3100 }),
    ];
    const [partition] = buildPartitions("school-teacher-annual-income", rows, "all");
    expect(partition?.values.map((v) => [v.areaCode, v.rank])).toEqual([["23000", 1], ["13000", 2]]);
    expect(partition?.referenceValues?.map((v) => v.areaCode)).toEqual(["03000"]);
  });

  it("推計の人数を持たない指標の partition は従来の形のまま (referenceValues を足さない)", () => {
    const [partition] = buildPartitions("total-population", [
      row("13000", "東京都", 1400, { rank: 1 }),
      row("27000", "大阪府", 880, { rank: 2 }),
    ], "all");
    expect(partition).not.toHaveProperty("referenceValues");
    expect(partition?.values[0]).not.toHaveProperty("sampleCount");
  });
});

describe("配布ファイルの参考値と別系列 (RANKING-DOWNLOAD-PARITY-01)", () => {
  const rows = [
    row("23000", "愛知県", 800, { rank: 1, sampleCount: 2400 }),
    row("13000", "東京都", 700, { rank: 2, sampleCount: 3100 }),
    row("03000", "岩手県", 491.4, { rank: null, sampleCount: 0, reference: true }),
  ];
  const snapshotOf = (metricKey: string, source: typeof rows) => ({
    generatedAt: "2026-12-16T00:00:00Z", rankingKey: metricKey, areaType: "prefecture",
    partitions: buildPartitions(metricKey, source, "all"),
  });

  it("2021 年の岩手県を順位 0 にせず、順位なし・参考値の印付きで渡す", async () => {
    vi.mocked(fetchFromR2AsJson).mockResolvedValue(snapshotOf("school-teacher-annual-income", rows));
    const [series] = unwrap(await getRankingDownloadSeries("school-teacher-annual-income", "prefecture", "original"));
    expect(series.values.map((v) => [v.areaCode, v.value, v.rank, v.reference ?? false])).toEqual([
      ["23000", 800, 1, false],
      ["13000", 700, 2, false],
      ["03000", 491.4, null, true],
    ]);
  });

  it("元指標に登録した別の指標だけを読み、登録の無いキーと値の無い系列は総数で代用しない", async () => {
    const item = { calculation: { normalizationOptions: [{ type: "series", metric: "x-per-1000", label: "人口千人当たり", unit: "所" }] } };
    vi.mocked(readRankingItemFromR2).mockResolvedValue(ok(item) as never);
    vi.mocked(fetchFromR2AsJson).mockImplementation(async (path: string) =>
      path.includes("/x-per-1000/") ? snapshotOf("x-per-1000", [row("13000", "東京都", 1.5, { rank: 1 })]) : snapshotOf("x", rows));
    const registered = unwrap(await getRankingDownloadSeries("x", "prefecture", "x-per-1000"));
    expect(registered).toMatchObject([{ basisKey: "x-per-1000", basisLabel: "人口千人当たり", sourceMetricKey: "x-per-1000" }]);
    expect(registered[0].values.map((v) => v.value)).toEqual([1.5]);
    expect(unwrap(await getRankingDownloadSeries("x", "prefecture", "all-bases")).map((s) => s.basisKey)).toEqual(["original", "x-per-1000"]);
    expect(unwrap(await getRankingDownloadSeries("x", "prefecture", "other-metric"))).toEqual([]);

    vi.mocked(fetchFromR2AsJson).mockImplementation(async (path: string) => (path.includes("/x-per-1000/") ? null : snapshotOf("x", rows)));
    expect(unwrap(await getRankingDownloadSeries("x", "prefecture", "x-per-1000"))).toEqual([]);
  });

  it("観測値を直接読む経路も参考値を除き、順位の無い年は 0 ではなく値から順位を付ける", async () => {
    const noRank = (areaCode: string, areaName: string, value: number) => ({ ...row(areaCode, areaName, value, { rank: null }), yearCode: "2020" });
    vi.mocked(readStatsValues).mockResolvedValue({ rows: [...rows, noRank("13000", "東京都", 5), noRank("27000", "大阪府", 9)] } as never);
    const result = await listRankingValuesAllYears("x", "prefecture");
    if (!result.success) throw result.error;
    expect(result.data.map((v) => [v.yearCode, v.areaCode, v.rank])).toEqual([
      ["2021", "23000", 1], ["2021", "13000", 2], ["2020", "27000", 1], ["2020", "13000", 2],
    ]);
  });
});
