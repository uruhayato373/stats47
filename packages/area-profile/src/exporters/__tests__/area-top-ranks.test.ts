import { fetchPrefectures } from "@stats47/area";
import { describe, expect, it } from "vitest";

import { candidatesOfMetric, FIRST_PER_CATEGORY, selectAreaTopRanks, type TopRankMetricInput } from "../area-top-ranks";

const CODES = fetchPrefectures().map((pref) => pref.prefCode);
/** 01000 が 1 位になる、大きい順の 47 県の値 */
function metric(overrides: Partial<TopRankMetricInput> = {}): TopRankMetricInput {
  const title = overrides.baseTitle ?? "梨の収穫量";
  return {
    rankingKey: "pear-harvest",
    label: title,
    baseTitle: title,
    unit: "t",
    year: "2024年",
    category: "agriculture",
    isKakei: false,
    polarity: null,
    prominence: 0,
    values: CODES.map((areaCode, i) => ({ areaCode, value: 100 - i, rank: i + 1 })),
    ...overrides,
  };
}
const forFirst = (m: TopRankMetricInput) => candidatesOfMetric(m).get("01000")!;

describe("candidatesOfMetric", () => {
  it("1〜3 位の県だけを候補にする", () => {
    expect([...candidatesOfMetric(metric()).keys()]).toEqual(["01000", "02000", "03000"]);
  });

  it("小さい順の 1 位は「日本一多い」と読めないので載せない", () => {
    const values = CODES.map((areaCode, i) => ({ areaCode, value: i + 1, rank: i + 1 }));
    expect(candidatesOfMetric(metric({ values })).size).toBe(0);
  });

  it.each([
    ["47 県そろわない", { values: metric().values.slice(0, 46) }],
    ["2019 年より古い", { year: "2015年度" }],
    ["高いほど悪い指標", { polarity: "higher-is-worse" as const }],
    ["極性が未確定でも死亡率は出さない", { baseTitle: "乳児死亡率" }],
  ])("%s ものは候補にしない", (_, overrides) => {
    expect(candidatesOfMetric(metric(overrides)).size).toBe(0);
  });

  it("多くの県が分け合う 1 位は載せず、少数のタイは県の数を残す", () => {
    const tied = (n: number) =>
      metric({ values: metric().values.map((v, i) => (i < n ? { ...v, value: 100, rank: 1 } : v)) });
    expect(candidatesOfMetric(tied(4)).has("01000")).toBe(false);
    expect(candidatesOfMetric(tied(2)).get("01000")?.ties).toBe(2);
  });
});

describe("selectAreaTopRanks", () => {
  it("支出額と購入数量、刻み違いは 1 件にまとめる", () => {
    const { first, firstCount } = selectAreaTopRanks([
      forFirst(metric({ rankingKey: "pear-a", baseTitle: "梨への支出" })),
      forFirst(metric({ rankingKey: "pear-b", baseTitle: "梨消費量" })),
      forFirst(metric({ rankingKey: "age-ten", baseTitle: "10歳人口" })),
      forFirst(metric({ rankingKey: "age-eleven", baseTitle: "11歳人口" })),
    ]);
    expect(first).toHaveLength(2);
    expect(firstCount).toBe(4);
  });

  it("1 つの分野で一覧を埋めない", () => {
    const names = ["米", "麦", "豆", "茶", "柿", "桃", "栗", "梅", "芋"];
    const { first } = selectAreaTopRanks(
      names.map((name, i) => forFirst(metric({ rankingKey: `crop${i}x`, baseTitle: `${name}の収穫量` }))),
    );
    expect(first).toHaveLength(FIRST_PER_CATEGORY);
  });

  it("1 位に載せたものと同じ題材を 2〜3 位に重ねない", () => {
    const second = candidatesOfMetric(
      metric({
        rankingKey: "pear-b",
        baseTitle: "梨消費量",
        values: metric().values.map((v, i) => (i === 0 ? { ...v, value: 99, rank: 2 } : i === 1 ? { ...v, value: 100, rank: 1 } : v)),
      }),
    ).get("01000")!;
    const { runnerUp } = selectAreaTopRanks([forFirst(metric({ rankingKey: "pear-a", baseTitle: "梨への支出" })), second]);
    expect(runnerUp).toEqual([]);
  });
});
