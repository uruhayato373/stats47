import { describe, expect, it } from "vitest";

import { countByArea, isStale, openCandidates, toCandidateRow, type RawCandidate } from "@/lib/search-growth";

const base: RawCandidate = {
  id: "ctr-opportunity::/blog/a",
  url: "/blog/a",
  type: "ctr-opportunity",
  status: "pending",
  score: 0.05,
  pageType: "blog-detail",
  evidence: [
    { metric: "impressions", value: 3078 },
    { metric: "ctr", value: 0.0003 },
  ],
  baselinePeriod: { start: "2026-10-30", end: "2026-11-26" },
};

describe("検索成長の候補を画面の行にする", () => {
  it("URL から台帳のキーと種類を出し、記録の無い指標は 0 でなく null にする", () => {
    const row = toCandidateRow(base);
    expect(row).toMatchObject({ key: "a", area: "blog", typeLabel: "クリック率を上げる余地", impressions: 3078, ctr: 0.0003, position: null, period: "2026-10-30〜2026-11-26" });
  });

  it("知らないページ種別は「その他」、知らない候補の種類は元の名前のまま出す", () => {
    const row = toCandidateRow({ ...base, pageType: "survey", type: "new-kind" });
    expect(row.area).toBe("other");
    expect(row.typeLabel).toBe("new-kind");
  });

  it("見送った候補は出さず、承認済みを先に、あとは点数の高い順に並べる", () => {
    const rows = openCandidates([
      { ...base, id: "low", score: 0.01 },
      { ...base, id: "dismissed", status: "dismissed", score: 0.9 },
      { ...base, id: "high", score: 0.08 },
      { ...base, id: "approved", status: "approved", score: 0.02 },
    ]);
    expect(rows.map((r) => r.id)).toEqual(["approved", "high", "low"]);
  });

  it("種類ごとの件数を数える", () => {
    const rows = openCandidates([base, { ...base, id: "r", url: "/ranking/x", pageType: "ranking-detail" }]);
    expect(countByArea(rows)).toMatchObject({ blog: 1, ranking: 1, theme: 0 });
  });

  it("作成日が 14 日より古い候補を古いと判定する", () => {
    const now = new Date("2026-12-20T00:00:00Z");
    expect(isStale("2026-12-05T00:00:00Z", now)).toBe(true);
    expect(isStale("2026-12-07T00:00:00Z", now)).toBe(false);
  });
});
