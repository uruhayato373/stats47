// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  RANKING_TABLE_COLUMN_WIDTHS,
  RANKING_TABLE_FRAME_WIDTH,
  RANKING_TABLE_SCROLLBAR_WIDTH,
  RANKING_TABLE_VALUE_MIN_WIDTH,
} from "../index";

describe("RankingDataTable の列幅", () => {
  it("固定の列と値の列の最小幅の合計が、縦スクロールの帯を引いた表の幅に収まる (超えると右端の偏差値が切れる)", () => {
    const fixed = Object.values(RANKING_TABLE_COLUMN_WIDTHS).reduce((sum, w) => sum + w, 0);
    // 枠 380px から表の左右の余白 20px と左の線 1px を引いた幅が、表を置ける幅
    const usable = RANKING_TABLE_FRAME_WIDTH - 21 - RANKING_TABLE_SCROLLBAR_WIDTH;
    expect(fixed + RANKING_TABLE_VALUE_MIN_WIDTH).toBeLessThanOrEqual(usable);
  });
});
