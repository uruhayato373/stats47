import { describe, expect, it } from "vitest";

import { checkFreshness } from "../normalized-freshness";

const KEY = "sample-metric";
const ARTIFACT = "values-per-population.json";

describe("checkFreshness (正規化 snapshot の鮮度)", () => {
  /**
   * values.json の generatedAt は「中身が最後に変わった生成の時刻」(前回配信と同じ中身なら引き継ぐ)。
   * 年次の統計は数か月変わらないので、毎週作り直される正規化 snapshot のほうが新しいのが正常な状態。
   * 差の絶対値で見ると、中身が 8 日変わらなかった指標がすべて鮮度違反になる。
   */
  it("values.json より正規化 snapshot のほうが新しいのは違反にしない", () => {
    expect(
      checkFreshness(KEY, ARTIFACT, "2026-06-01T03:00:00.000Z", "2026-11-09T03:00:00.000Z"),
    ).toEqual([]);
  });

  it("values.json が変わったのに正規化 snapshot が 8 日を超えて古いままなら relative で違反にする", () => {
    expect(
      checkFreshness(KEY, ARTIFACT, "2026-11-09T03:00:00.000Z", "2026-10-30T03:00:00.000Z"),
    ).toEqual([{ key: KEY, artifact: ARTIFACT, ageDays: 10, kind: "relative" }]);
  });

  it("正規化 snapshot が 8 日以内の古さなら違反にしない", () => {
    expect(
      checkFreshness(KEY, ARTIFACT, "2026-11-09T03:00:00.000Z", "2026-11-02T03:00:00.000Z"),
    ).toEqual([]);
  });

  // 中身が同じ snapshot は前回の generatedAt を引き継ぐ (11-14〜)。11-04 から中身の変わらない 359 件が
  // 12-05 の監査で「現在から 31 日」として違反に数えられた。現在との差では判定しない
  it("中身が変わらず時刻を引き継いだ snapshot は、現在から何日古くても違反にしない", () => {
    expect(checkFreshness(KEY, ARTIFACT, "2026-09-01T03:00:00.000Z", "2026-09-01T02:00:00.000Z")).toEqual([]);
  });

  it("時刻が無い・読めないときは relative を判定しない", () => {
    expect(checkFreshness(KEY, ARTIFACT, undefined, "2026-11-09T03:00:00.000Z")).toEqual([]);
    expect(checkFreshness(KEY, ARTIFACT, "壊れた値", "2026-11-09T03:00:00.000Z")).toEqual([]);
  });
});
