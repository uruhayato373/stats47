import { describe, expect, it } from "vitest";

import { countPagesByKind, summarizePrefectureRankingWaves } from "@/lib/data-assets";

describe("データ資産の全体像", () => {
  it("ページを種別ごとに数え、published が false の行だけを未公開にする", () => {
    const rows = countPagesByKind([
      { kind: "ranking" },
      { kind: "ranking", published: true },
      { kind: "ranking", published: false },
      { kind: "survey", published: false },
      {},
    ]);
    expect(rows.find((row) => row.kind === "ranking")).toMatchObject({ label: "都道府県ランキング", total: 3, published: 2 });
    expect(rows.find((row) => row.kind === "survey")).toMatchObject({ total: 1, published: 0 });
    expect(rows.find((row) => row.kind === "unknown")).toMatchObject({ label: "unknown", total: 1, published: 1 });
    expect(rows[0].kind).toBe("ranking");
  });

  it("県内ランキングは、出すと決めた段階の指標だけをページ数に入れる", () => {
    const summary = summarizePrefectureRankingWaves({
      waves: [
        { id: "pilot", status: "released", keys: ["a", "b"] },
        { id: "next", status: "planned", keys: ["c"] },
      ],
      queue: ["d", "e", "f"],
    });
    expect(summary).toEqual({ released: 2, planned: 1, queued: 3, pages: 94 });
  });
});
