import { describe, expect, it } from "vitest";
import { correctBookFigure, KINDLE_FIGURE_CORRECTIONS } from "../figure-corrections";

describe("figure corrections (SVG text only)", () => {
  it("rewrites every occurrence of the label and leaves numbers untouched", () => {
    const svg = '<svg><title>国籍別 外国人宿泊者構成（上位15県）</title><text>国籍別 外国人宿泊者構成（上位15県）</text><text>3.29</text></svg>';
    const out = correctBookFigure("inbound-by-nationality-regional-preference", "nationality-composition-top15", svg);
    expect(out).toContain("<title>国籍別 外国人延べ宿泊者数（2024年・人泊・上位15県）</title>");
    expect(out).toContain("<text>国籍別 外国人延べ宿泊者数（2024年・人泊・上位15県）</text>");
    expect(out).toContain("<text>3.29</text>");
  });
  it("stops the edition when the R2 figure no longer contains the source text", () => {
    expect(() => correctBookFigure("inbound-by-nationality-regional-preference", "nationality-composition-top15", "<svg><text>別の題</text></svg>")).toThrow(/Figure correction source changed/);
  });
  it("passes figures without corrections through unchanged", () => {
    expect(correctBookFigure("crime-rate-regional-gap", "no-such-figure", "<svg/>")).toBe("<svg/>");
  });
});

describe("fixFigureTemplate", () => {
  it("空の出典行を消し、横幅 1080 の型で収まらない題の字を小さくする", async () => {
    const { fixFigureTemplate } = await import("../figure-corrections");
    const svg = '<svg viewBox="0 0 1080 1350"><text x="64" y="120" font-size="72" font-weight="700">外国人延べ宿泊者数 都道府県ランキング</text><text x="64" y="1310.0" font-size="26.0">出典：</text></svg>';
    const out = fixFigureTemplate(svg);
    expect(out).not.toContain("出典：");
    expect(out).toContain('font-size="50"');
    const short = '<svg viewBox="0 0 1080 1350"><text x="64" y="120" font-size="72">財政力指数</text><text>出典：総務省</text></svg>';
    expect(fixFigureTemplate(short)).toBe(short);
  });
  // 図の年の書き方は指標の定義 (yearFormat) で決まり、公開中の図が正しい (BLOG-FIGURE-REDRAW-REGRESSION-01 2026-12-17)
  it("does not rewrite the year label of any figure into 年度", () => {
    for (const [key, list] of Object.entries(KINDLE_FIGURE_CORRECTIONS)) {
      for (const c of list) expect(/\d年度/.test(c.after) && !/\d年度/.test(c.before), key).toBe(false);
    }
  });
});
