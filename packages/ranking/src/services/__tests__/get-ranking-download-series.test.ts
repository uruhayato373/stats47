import { err, ok } from "@stats47/types";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("../../repositories/ranking-item", () => ({ readRankingItemFromR2: vi.fn() }));
vi.mock("../../repositories/ranking-value", () => ({
  readAllYearsNormalizedRankingValuesFromR2: vi.fn(),
  readAllYearsRankingValuesWithReferencesFromR2: vi.fn(),
}));

import { readRankingItemFromR2 } from "../../repositories/ranking-item";
import {
  readAllYearsNormalizedRankingValuesFromR2,
  readAllYearsRankingValuesWithReferencesFromR2,
} from "../../repositories/ranking-value";
import { getRankingDownloadSeries } from "../get-ranking-download-series";

const row = { areaCode: "13000", areaName: "東京都", yearCode: "2025", yearName: "2025年", value: 1, unit: "人", rank: 1 };
const failure = err(new Error("R2 unavailable"));
const item = { calculation: { normalizationOptions: [{ type: "series", metric: "x-per-y", label: "Y当たり" }] } };

const load = (basis: string) => getRankingDownloadSeries("x", "prefecture", basis);

beforeEach(() => {
  vi.mocked(readRankingItemFromR2).mockResolvedValue(ok(item) as never);
  vi.mocked(readAllYearsRankingValuesWithReferencesFromR2).mockResolvedValue(ok({ values: [row], referenceValues: [] }) as never);
  vi.mocked(readAllYearsNormalizedRankingValuesFromR2).mockResolvedValue(ok([row]) as never);
});

describe("getRankingDownloadSeries", () => {
  it("全系列は総数・正規化・登録した別の指標を並べる", async () => {
    const result = await load("all-bases");
    expect(result.success && result.data.map((s) => s.basisKey)).toEqual(["original", "per_population", "per_area", "x-per-y"]);
  });

  it("データの無い系列は省く (失敗ではない)", async () => {
    vi.mocked(readAllYearsNormalizedRankingValuesFromR2).mockResolvedValue(ok([]));
    const result = await load("all-bases");
    expect(result.success && result.data.map((s) => s.basisKey)).toEqual(["original", "x-per-y"]);
  });

  // 失敗した系列を黙って外すと、列の欠けたファイルが完全なものとして edge に 30 日残る
  it.each([
    ["総数", () => vi.mocked(readAllYearsRankingValuesWithReferencesFromR2).mockResolvedValue(failure)],
    ["正規化系列の 1 つ", () => vi.mocked(readAllYearsNormalizedRankingValuesFromR2).mockResolvedValueOnce(failure)],
    ["系列の一覧 (item)", () => vi.mocked(readRankingItemFromR2).mockResolvedValue(failure)],
    ["別の指標の値", () =>
      vi.mocked(readAllYearsRankingValuesWithReferencesFromR2).mockImplementation(async (key) =>
        (key === "x-per-y" ? failure : ok({ values: [row], referenceValues: [] })) as never)],
  ])("全系列で%sが読めなければ、残りだけを返さず失敗にする", async (_name, breakRead) => {
    breakRead();
    expect((await load("all-bases")).success).toBe(false);
  });

  it.each(["original", "per_population", "x-per-y"])("%s の読み取り失敗を「データなし」にしない", async (basis) => {
    vi.mocked(readAllYearsRankingValuesWithReferencesFromR2).mockResolvedValue(failure);
    vi.mocked(readAllYearsNormalizedRankingValuesFromR2).mockResolvedValue(failure);
    expect((await load(basis)).success).toBe(false);
  });
});
