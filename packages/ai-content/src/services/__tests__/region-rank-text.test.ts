import { describe, expect, it } from "vitest";
import { buildRegionAverageText, buildRegionRankText, regionPositionLabel } from "../prompts/region-rank-text";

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

describe("同値の県", () => {
  it("同値のまとまりは並び順で上下に分けず、同じ位置の言葉を付ける", () => {
    // 九州・沖縄 8 県: 熊本と宮崎が同値で 4〜5 番目 (中心 4.5 = 真ん中)
    expect(regionPositionLabel(4, 8, 5)).toBe("ちょうど真ん中");
    // 四国 4 県: 香川と愛媛が同値で 2〜3 番目
    expect(regionPositionLabel(2, 4, 3)).toBe("ちょうど真ん中");
    // 中部 9 県のうち 6 県が同値の最下位
    expect(regionPositionLabel(4, 9, 9)).toBe("最下位");
    expect(regionPositionLabel(1, 3, 3)).toBe("地方内はすべて同値");
  });

  it("表では同値の県に同じ番目の幅と言葉を出す", () => {
    const rows = [
      { areaName: "徳島県", rank: 1 },
      { areaName: "香川県", rank: 5 },
      { areaName: "愛媛県", rank: 5 },
      { areaName: "高知県", rank: 9 },
    ];
    const others = ["北海道", "青森県", "岩手県"].map((areaName, i) => ({ areaName, rank: 20 + i }));
    const text = buildRegionRankText([...rows, ...others]);
    expect(text).toContain("香川県 5位 4県中2〜3番目に同値2県 ちょうど真ん中");
    expect(text).toContain("愛媛県 5位 4県中2〜3番目に同値2県 ちょうど真ん中");
  });
});

// 2026-12-24: 5 県すべてが平均を下回る中国地方を「下回る県が多い」、3 対 3 の東北を「下回る県が目立つ」と書いた
// 解説が審査を通った。件数を数えさせず、どちらの県かまで表で渡す。
describe("buildRegionAverageText", () => {
  const rows = [
    { areaName: "鳥取県", value: 36 },
    { areaName: "島根県", value: 63 },
    { areaName: "愛媛県", value: 101 },
    { areaName: "香川県", value: 86 },
  ];

  it("全部が下回る地方は上回る側を「なし」にし、分かれる地方は県名を分ける", () => {
    const text = buildRegionAverageText(rows, 86.1);
    expect(text).toContain("中国 全2: 上回る=なし / 下回る=鳥取県・島根県の2");
    expect(text).toContain("四国 全2: 上回る=愛媛県の1 / 下回る=香川県の1");
  });

  it("平均と同値の県はどちらにも入れず、値の無い地方は出さない", () => {
    const text = buildRegionAverageText(rows, 86);
    expect(text).toContain("四国 全2: 上回る=愛媛県の1 / 下回る=なし");
    expect(text).not.toContain("関東");
  });
});
