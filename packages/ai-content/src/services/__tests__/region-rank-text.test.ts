import { describe, expect, it } from "vitest";
import { buildRegionRankText, regionPositionLabel } from "../prompts/region-rank-text";

// 2026-12-08 の一括生成で「7 県中 4 番目」を「中ほどより上」と書いた解説が約 15 件差し戻された。
// 地方の中の位置はモデルに数えさせず、言葉で渡す。
describe("regionPositionLabel", () => {
  it("奇数の地方のちょうど真ん中は上にも下にも入れない", () => {
    expect(regionPositionLabel(4, 7)).toBe("ちょうど真ん中");
    expect(regionPositionLabel(5, 9)).toBe("ちょうど真ん中");
  });

  it("真ん中より下は下半分 (9 県中 6 番目・5 県中 4 番目)", () => {
    expect(regionPositionLabel(6, 9)).toBe("下半分");
    expect(regionPositionLabel(4, 5)).toBe("下半分");
    expect(regionPositionLabel(3, 4)).toBe("下半分");
  });

  it("両端と 1 県だけの地方", () => {
    expect(regionPositionLabel(1, 7)).toBe("最上位");
    expect(regionPositionLabel(7, 7)).toBe("最下位");
    expect(regionPositionLabel(1, 1)).toBe("地方で唯一");
    expect(regionPositionLabel(2, 4)).toBe("上半分");
  });
});

describe("buildRegionRankText", () => {
  it("各県に地方内の番目と位置の言葉を付ける", () => {
    const names = ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県"];
    const rows = names.map((areaName, i) => ({ areaName, rank: i + 1 }));
    const text = buildRegionRankText(rows);
    // 7 地方のうち 6 地方は該当県なしだが、対応付けは全件取れているので表は出る
    expect(text).toContain("北海道 1位 7県中1番目 最上位");
    expect(text).toContain("宮城県 4位 7県中4番目 ちょうど真ん中");
    expect(text).toContain("福島県 7位 7県中7番目 最下位");
  });
});
