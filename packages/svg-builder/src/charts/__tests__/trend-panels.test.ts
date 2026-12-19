import { PREFECTURE_COUNT, to5DigitPrefCode } from "@stats47/area";
import { describe, expect, it } from "vitest";

import {
  generateTrendPanelSvg,
  generateTrendSmallMultiplesSvg,
  type TrendSeries,
} from "../trend-panels";

const years = Array.from({ length: 14 }, (_, i) => 2011 + i);
const mk = (role: TrendSeries["role"], label: string, f: (y: number) => number | null): TrendSeries => ({
  label,
  role,
  points: years.map((year) => ({ year, value: f(year) })),
});
const code = (i: number) => to5DigitPrefCode(i + 1);
const panels47 = (nullAt?: number) =>
  Array.from({ length: PREFECTURE_COUNT }, (_, i) => ({
    areaCode: code(i),
    series: [
      mk("reference", "全国中央値", () => 0.5),
      mk("primary", "県", (y) => (y === nullAt ? null : 0.4 + i * 0.01 + (y - 2011) * 0.005)),
    ],
  }));
const smOpts = { title: "T", subtitle: "S", unit: "指数", decimals: 2 };

const four = (extra?: Partial<Parameters<typeof generateTrendPanelSvg>[0]["panels"][0]>) => ({
  areaCode: "28000",
  panels: Array.from({ length: 4 }, (_, i) => ({
    title: `指標${i}`,
    unit: "%",
    decimals: 1,
    series: [mk("primary", "兵庫県", (y) => 10 + (y - 2011))],
    ...(i === 0 ? extra : {}),
  })),
});

describe("generateTrendSmallMultiplesSvg", () => {
  it("viewBox とサイズが一致する", () => {
    const svg = generateTrendSmallMultiplesSvg(panels47(), smOpts);
    const m = svg.match(/viewBox="0 0 (\d+) (\d+)" width="(\d+)" height="(\d+)"/)!;
    expect(m[1]).toBe("1200");
    expect(m[1]).toBe(m[3]);
    expect(m[2]).toBe(m[4]);
  });
  it("47 パネルで 47 個の県名ラベル", () => {
    const svg = generateTrendSmallMultiplesSvg(panels47(), smOpts);
    expect(svg.match(/class="trend-name"/g)).toHaveLength(47);
    expect(svg).toContain(">北海道</text>");
    expect(svg).toContain(">沖縄</text>");
  });
  it("null の欠測で折れ線が分断される", () => {
    const base = generateTrendSmallMultiplesSvg(panels47(), smOpts).match(/class="trend-line"/g)!.length;
    const gap = generateTrendSmallMultiplesSvg(panels47(2018), smOpts).match(/class="trend-line"/g)!.length;
    expect(gap - base).toBe(47);
  });
  it("yDomain 指定が共通縦軸として注記に出る", () => {
    const svg = generateTrendSmallMultiplesSvg(panels47(), { ...smOpts, yDomain: [0.2, 1.2] });
    expect(svg).toContain("縦軸: 0.20〜1.20 指数");
  });
  it("文字列をエスケープし決定的", () => {
    const p = panels47();
    p[0].series[1].label = "<&>";
    const a = generateTrendSmallMultiplesSvg(p, smOpts);
    expect(a).toContain("&lt;&amp;&gt;");
    expect(a).not.toContain("<&>");
    expect(generateTrendSmallMultiplesSvg(p, smOpts)).toBe(a);
  });
});

describe("generateTrendPanelSvg", () => {
  const o = { title: "T", subtitle: "S" };
  it("1200x1000", () => {
    expect(generateTrendPanelSvg(four(), o)).toContain('viewBox="0 0 1200 1000" width="1200" height="1000"');
  });
  it("閾値線は指定時のみ", () => {
    expect(generateTrendPanelSvg(four(), o)).not.toContain("trend-threshold");
    const svg = generateTrendPanelSvg(four({ thresholdLines: [{ value: 25, label: "早期健全化基準" }] }), o);
    expect(svg.match(/class="trend-threshold"/g)).toHaveLength(1);
    expect(svg).toContain("早期健全化基準");
  });
  it("null で分断し、4 桁の年を出す", () => {
    const s = mk("primary", "x", (y) => (y === 2017 ? null : 1 + y - 2011));
    const svg = generateTrendPanelSvg(four({ series: [s] }), o);
    expect(svg.match(/class="trend-line"/g)).toHaveLength(2 + 3);
    expect(svg).toContain(">2011</text>");
    expect(svg).toContain(">2024</text>");
  });
  it("ラベルをエスケープする", () => {
    const svg = generateTrendPanelSvg(four({ title: "<&>" }), o);
    expect(svg).toContain("&lt;&amp;&gt;");
  });
  it("パネル数が 4 以外なら例外", () => {
    const bad = four();
    bad.panels.pop();
    expect(() => generateTrendPanelSvg(bad, o)).toThrow();
  });
});
