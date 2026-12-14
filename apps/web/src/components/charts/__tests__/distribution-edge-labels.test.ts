import { describe, expect, test } from "vitest";

import { distributionEdgeLabels, formatDistributionValueWithUnit } from "../distribution-edge-labels";

describe("formatDistributionValueWithUnit", () => {
  test("桁の接頭辞を持つ単位は「167万百万円」と重ねず、本文と同じ万・億・兆で書く", () => {
    expect(formatDistributionValueWithUnit(1_670_000, "百万円")).toBe("1.7兆円");
    expect(formatDistributionValueWithUnit(50_970, "百万円")).toBe("510億円");
    expect(formatDistributionValueWithUnit(3_181, "千円")).toBe("318万円");
  });

  test("接頭辞の無い単位は従来の短縮表記のまま", () => {
    expect(formatDistributionValueWithUnit(460_000, "人")).toBe("46万人");
    expect(formatDistributionValueWithUnit(20, "%")).toBe("20%");
  });

  test("端のラベルも同じ書き方になる", () => {
    const edges = distributionEdgeLabels(
      [
        { x0: 0, x1: 10, isOverflow: false, isUnderflow: false },
        { x0: 1_670_000, x1: 2e7, isOverflow: true, isUnderflow: false },
      ],
      "百万円",
    );
    expect(edges?.max).toBe("1.7兆円 以上");
    expect(edges?.max).not.toContain("万百万");
  });
});
