import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { renderPairedBarsChart, type PairedBarChart } from '@/lib/template-paired-bars';
import { assertMinimalChartCopy } from '@stats47/ops/media/image-copy.mjs';

// The two panels deliberately differ in unit and period: that is the case the type exists for.
const chart = (): PairedBarChart => ({
  title: '出荷額と従業者数', meta: '製造業', source: '架空の値',
  areas: ['甲県', '乙県', '丙県'],
  panels: [
    { label: '出荷額', period: '2024年', unit: '兆円', values: [16, 8, 0], decimals: 1 },
    { label: '従業者数', period: '2021年', unit: '万人', values: [21.1, 38.6, 27.2], decimals: 1 },
  ],
});

describe('指標を並べる棒グラフ', () => {
  it('段ごとに指標名・時点・単位を書き、どの段も同じ地域を同じ順で並べる', async () => {
    const svg = renderPairedBarsChart(chart());
    expect(svg).toContain('data-image-template="paired-bar"');
    for (const word of ['出荷額', '2024年', '兆円', '従業者数', '2021年', '万人']) expect(svg).toContain(word);
    const order = [...svg.matchAll(/>(甲県|乙県|丙県)<\/text>/g)].map((m) => m[1]);
    expect(order).toEqual(['甲県', '乙県', '丙県', '甲県', '乙県', '丙県']);
    expect(() => assertMinimalChartCopy(svg)).not.toThrow();
    expect(await sharp(await sharp(Buffer.from(svg)).png().toBuffer()).metadata()).toMatchObject({ width: 1080, height: 1350 });
  });
  it('棒の長さは段の中の最大値に対する割合で、0 から始まる', () => {
    const widths = [...renderPairedBarsChart(chart()).matchAll(/data-value="([\d.]+)".*?<rect[^>]*? width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(widths).toHaveLength(6);
    expect(widths[1][1] / widths[0][1]).toBeCloseTo(0.5, 2);
    expect(widths[2][1]).toBe(0);
  });
  it('値の数の違い・負の値・時点や単位の欠けは、描かずに止める', () => {
    const broken = (patch: Partial<PairedBarChart['panels'][number]>) => () => renderPairedBarsChart({ ...chart(), panels: [{ ...chart().panels[0], ...patch }, chart().panels[1]] });
    expect(broken({ values: [16, 8] })).toThrow(/値の数/);
    expect(broken({ values: [16, 8, -1] })).toThrow(/値の数/);
    expect(broken({ period: '' })).toThrow(/時点と単位/);
    expect(broken({ unit: '' })).toThrow(/時点と単位/);
    expect(() => renderPairedBarsChart({ ...chart(), areas: ['甲県'] })).toThrow(/並べる地域/);
  });
});
