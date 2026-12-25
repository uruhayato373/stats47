// @vitest-environment node
import { describe, expect, it } from "vitest";

import { selectRelatedRankings, type RelatedRankingCandidate } from "../select-related-rankings";

const item = (rankingKey: string, overrides: Partial<RelatedRankingCandidate> = {}): RelatedRankingCandidate => ({
  rankingKey,
  title: `題 ${rankingKey}`,
  ...overrides,
});
const keys = (items: RelatedRankingCandidate[]) => items.map((i) => i.rankingKey);

describe("selectRelatedRankings", () => {
  it("今のランキングを除き、件数の上限を守る", () => {
    const items = Array.from({ length: 20 }, (_, i) => item(`k${i}`));
    const result = keys(selectRelatedRankings(items, "k0", 9));
    expect(result).toHaveLength(9);
    expect(new Set(result).size).toBe(9);
    expect(result).not.toContain("k0");
  });

  it("同じまとまり、同じ題の順に先頭へ置く", () => {
    const items = [
      item("top"),
      item("same-title", { title: "漁獲量" }),
      item("workers", { groupKey: "fishery" }),
      item("catch", { groupKey: "fishery", title: "漁獲量" }),
      item("harvest", { groupKey: "fishery" }),
    ];
    const result = keys(selectRelatedRankings(items, "catch", 9));
    expect(result.slice(0, 2)).toEqual(["harvest", "workers"]);
    expect(result.slice(2)).toEqual(["same-title", "top"]);
  });

  it("近い指標が無ければ、スマホで見える 3 件は分野の注目順にする", () => {
    const items = Array.from({ length: 30 }, (_, i) => item(`k${i}`));
    expect(keys(selectRelatedRankings(items, "k20", 9)).slice(0, 3)).toEqual(["k0", "k1", "k2"]);
  });

  it("どの指標にも、ほかのランキングから 6 件以上のリンクが届く (分野の先頭だけに偏らせない)", () => {
    const items = Array.from({ length: 100 }, (_, i) => item(`k${i}`));
    const inbound = new Map(items.map((i) => [i.rankingKey, 0]));
    for (const page of items) {
      for (const key of keys(selectRelatedRankings(items, page.rankingKey, 9))) inbound.set(key, inbound.get(key)! + 1);
    }
    expect(Math.min(...inbound.values())).toBeGreaterThanOrEqual(6);
  });

  it("空の一覧と、一覧に無いキーでも落ちない", () => {
    expect(selectRelatedRankings([], "any", 9)).toEqual([]);
    expect(keys(selectRelatedRankings([item("a")], "missing", 9))).toEqual(["a"]);
  });
});
