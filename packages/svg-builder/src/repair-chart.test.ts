import { describe, expect, it } from 'vitest';
import { CHART_THEMES } from '@stats47/types';
import { extractTextBoxes, findChartTextIssues } from './lint/svg-lint.mjs';
import { repairChart, restoreDark, wrapChartCopy } from './repair-chart.mjs';

const frame = (s: string) => '<svg viewBox="0 0 1080 1350">' + s + '</svg>';
describe('既存記事の図の修復', () => {
  it.each([184, 230, 1310])(
    '長い行を省略せず分割してもサイズと本文を維持する y=%s',
    (y) => {
      const label =
        '全国学力テストの回答状況と都道府県ごとの平均正答率の比較（公立小学校・中学校）';
      const svg = frame(
        '<text x="64" y="' + y + '" font-size="30">' + label + '</text>'
      );
      expect(findChartTextIssues(svg).overflows).not.toHaveLength(0);
      const wrapped = wrapChartCopy(svg);
      expect(
        extractTextBoxes(wrapped)
          .boxes.map((box) => box.label)
          .join('')
      ).toBe(label);
      expect(wrapped.match(/font-size="30"/g)).toHaveLength(2);
      expect(findChartTextIssues(wrapped)).toEqual({
        overflows: [],
        overlaps: [],
      });
      expect(wrapChartCopy(wrapped)).toBe(wrapped);
    }
  );
  it('単位が長い上位欄では数値を同じ列へ移す', () => {
    const svg = frame(
      '<g data-top="1"><text x="78" y="370">1</text><text x="112" y="370" font-size="40">北海道</text><text x="216" y="370" font-size="44" text-anchor="end">124</text><text x="440" y="370" font-size="30" text-anchor="end">人(人口10万対)</text></g>'
    );
    expect(findChartTextIssues(svg).overlaps.length).toBeGreaterThan(0);
    expect(repairChart(svg, 'a/data/a-map.svg')).toContain('>124</text>');
  });
  it('暗色版の題名は地色に埋もれず、棒の位置と長さが同じ', () => {
    const svg = frame(
      '<rect class="svg-bg"/><text class="svg-title">図</text><rect x="30" width="47" fill="#1565c0"/>'
    );
    const dark = restoreDark(svg, CHART_THEMES.dark);
    expect(dark).toContain('fill="' + CHART_THEMES.dark.ink + '"');
    expect(dark).toContain('fill="' + CHART_THEMES.dark.paper + '"');
    expect(dark).toContain('x="30" width="47"');
  });
  it('修復できない図は公開させない', () => {
    expect(() =>
      repairChart(frame('<text x="1500" y="100">範囲外</text>'), 'a/data/a.svg')
    ).toThrow();
  });
});
