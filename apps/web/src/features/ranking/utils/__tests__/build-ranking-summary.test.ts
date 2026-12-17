// @vitest-environment node
import { CAPITAL_CITY_SCOPE, PREFECTURE_SCOPE, type RankingValue } from "@stats47/ranking";
import { describe, expect, it } from "vitest";


import { buildRankingSummary } from "../build-ranking-summary";

function row(areaCode: string, areaName: string, value: number | null, rank: number | null): RankingValue {
  return { metricKey: "A01", areaCode, areaName, yearCode: "2023", yearName: "2023年", value, rank, unit: "" } as RankingValue;
}

const summaryOf = (unit: string, rows: RankingValue[], scope = PREFECTURE_SCOPE) =>
  buildRankingSummary({ unit, valueDisplay: undefined }, rows, scope);

describe("buildRankingSummary", () => {
  it("1 位と最下位を順位で決める (少ないほど上位の指標で表と逆にしない)", () => {
    const result = summaryOf("%", [row("47000", "沖縄県", 3.8, 3), row("18000", "福井県", 1.4, 1), row("13000", "東京都", 2.6, 2)]);
    expect(result?.top.names).toBe("福井県");
    expect(result?.bottom.names).toBe("沖縄県");
    expect(result?.topNames).toBe("福井県、東京都、沖縄県");
  });

  it("同率は並べて書き、4 つ以上は件数にまとめる", () => {
    const tied = summaryOf("cm", [row("15000", "新潟県", 171, 1), row("18000", "福井県", 171, 1), row("47000", "沖縄県", 167.6, 3)]);
    expect(tied?.top).toMatchObject({ names: "新潟県・福井県", count: 2, valueText: "171.0cm" });

    const zeros = [["01000", "県01"], ["02000", "県02"], ["03000", "県03"], ["05000", "県05"]].map(([code, name]) => row(code, name, 0, 2));
    expect(summaryOf("館", [row("13000", "東京都", 3, 1), ...zeros])?.bottom.names).toBe("県01など4都道府県");
    expect(summaryOf("円", [row("13000", "東京都区部", 3, 1), ...zeros], CAPITAL_CITY_SCOPE)?.bottom.names).toBe("県01など4市");
  });

  it("負の値をまたぐときは倍率にせず、% の差はポイントで書く", () => {
    const result = summaryOf("％", [row("13000", "東京都", 1.35, 1), row("05000", "秋田県", -8.13, 2)]);
    expect(result?.gapText).toBe("9.48ポイント");
    expect(summaryOf("kg", [row("07000", "福島市", 75, 1), row("34000", "広島市", 47.24, 2)])?.gapText).toBe("約1.6倍（差は27.76kg）");
    expect(summaryOf("cm", [row("15000", "新潟県", 171, 1), row("47000", "沖縄県", 167.6, 2)])?.gapText).toBe("3.4cm");
  });

  it("欠測・順位の無い行・全国の行を数えず、残りが無ければ null", () => {
    const missing = [row("00000", "全国", 99, 0), row("03000", "岩手県", null, null), row("02000", "青森県", 5, null)];
    expect(summaryOf("人", [...missing, row("13000", "東京都", 4, 1), row("01000", "北海道", 2, 2)])).toMatchObject({
      count: 2, top: { names: "東京都" }, bottom: { names: "北海道" },
    });
    expect(summaryOf("人", missing)).toBeNull();
    expect(summaryOf("人", [])).toBeNull();
  });

  it("計算値の観測値は表と同じ桁に丸める", () => {
    const result = summaryOf("％", [row("01000", "北海道", 27.840522873303406, 1), row("47000", "沖縄県", 18.41, 2)]);
    expect(result?.top.valueText).toBe("27.84%");
  });
});
