import { describe, expect, it } from "vitest";

import { fillPrefectureFacts } from "../prefecture-facts-fill";

const FACTS = [
  { areaName: "岡山県", areaCode: "33000", rank: 5, value: 120 },
  { areaName: "広島県", areaCode: "34000", rank: 9, value: 98 },
  { areaName: "北海道", areaCode: "01000", rank: 1, value: 300 },
];

describe("fillPrefectureFacts", () => {
  it("LLM が取り違えた地域コード・順位・値を、観測値から県名で引いて上書きする", () => {
    // 2026-12-02 の gasoline-consumption-quantity と同じ型: 岡山に広島のコード (1 つずれ)
    const parsed = {
      insights: "本文",
      prefectureCommentary: {
        items: [
          { areaCode: "31000", areaName: "岡山県", rank: 4, value: 1, commentary: "岡山の解説です。" },
          { areaCode: "33000", areaName: "広島", rank: 0, value: 0, commentary: "広島の解説です。" },
          { areaCode: "", areaName: "北海道", rank: 0, value: 0, commentary: "北海道の解説です。" },
        ],
      },
    };
    const { parsed: out, filled, unmatched } = fillPrefectureFacts(parsed, FACTS);
    expect(filled).toBe(3);
    expect(unmatched).toEqual([]);
    expect(out.prefectureCommentary.items).toEqual([
      { areaCode: "33000", areaName: "岡山県", rank: 5, value: 120, commentary: "岡山の解説です。" },
      { areaCode: "34000", areaName: "広島県", rank: 9, value: 98, commentary: "広島の解説です。" },
      { areaCode: "01000", areaName: "北海道", rank: 1, value: 300, commentary: "北海道の解説です。" },
    ]);
    expect(out.insights).toBe("本文");
  });

  it("観測値に無い県名は触らずに残し、監査に落とさせる", () => {
    const item = { areaCode: "99000", areaName: "架空県", rank: 3, value: 7, commentary: "x" };
    const { parsed: out, filled, unmatched } = fillPrefectureFacts({ prefectureCommentary: { items: [item] } }, FACTS);
    expect(filled).toBe(0);
    expect(unmatched).toEqual(["架空県"]);
    expect((out.prefectureCommentary as { items: unknown[] }).items[0]).toEqual(item);
  });

  it("県別解説が無い候補はそのまま返す", () => {
    const parsed: { insights: string; prefectureCommentary?: unknown } = { insights: "本文" };
    expect(fillPrefectureFacts(parsed, FACTS)).toEqual({ parsed, filled: 0, unmatched: [] });
  });
});
