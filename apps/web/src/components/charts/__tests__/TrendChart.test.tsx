import { fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { TrendChart } from '../TrendChart';

describe('TrendChart (axis="none") pointer interaction', () => {
  afterEach(() => {
    document.getElementById('prefecture-map-tooltip')?.remove();
  });

  it('pointer移動で年次値のtooltipを表示し、離れると閉じる', async () => {
    const { container } = render(
      <TrendChart
        axis="none"
        points={[
          { year: 2023, value: 1.1 },
          { year: 2024, value: 1.2 },
        ]}
        label="財政力指数"
      />,
    );

    const hitArea = await waitFor(() => {
      const element = container.querySelector('[data-chart="trend"][data-axis="none"]:has([data-series="line"])');
      expect(element).not.toBeNull();
      return element as SVGSVGElement;
    });

    fireEvent.pointerMove(hitArea, {
      clientX: 20,
      clientY: 20,
      pageX: 20,
      pageY: 20,
    });

    const tooltip = document.getElementById('prefecture-map-tooltip');
    expect(tooltip).not.toBeNull();
    expect(tooltip).toHaveStyle({ opacity: '1' });
    expect(tooltip).toHaveTextContent('財政力指数');

    fireEvent.pointerLeave(hitArea);
    expect(tooltip).toHaveStyle({ opacity: '0' });
  });

  const draw = async (points: { year: number; value: number }[]) => {
    const { container } = render(<TrendChart axis="none" points={points} label="財政力指数" unit="" />);
    return waitFor(() => {
      const svg = container.querySelector('svg:has([data-series="line"])');
      expect(svg).not.toBeNull();
      return svg as SVGSVGElement;
    });
  };

  it('余白を持たず左右の端まで描き、点は暦年でなく等間隔に並べる (置き場の端まで広げる図。2026-11-24)', async () => {
    const svg = await draw([{ year: 2000, value: 1 }, { year: 2001, value: 3 }, { year: 2020, value: 2 }]);
    expect(svg.getAttribute('viewBox')).toBe('0 0 320 84');
    const numbers = svg.querySelector('[data-series="line"]')!.getAttribute('d')!.match(/-?[\d.]+/g)!.map(Number);
    expect(numbers[0]).toBe(0);
    expect(numbers.at(-2)).toBe(320);
    // 2 点目 (最大値) は真ん中・上の余白 8
    expect(svg.querySelector('[data-series="line"]')!.getAttribute('d')).toContain(',160,8');
    // 最小の値でも線が下端 (84) に付かない
    expect(numbers[1]).toBeLessThan(84);
    expect(svg.querySelector('[data-series="line-fill"]')).not.toBeNull();
    expect(svg.querySelectorAll('svg > g line')).toHaveLength(0);
  });

  it('値が無いときは同じ高さで「データなし」を出す', () => {
    const { container } = render(<TrendChart axis="none" points={[]} label="財政力指数" />);
    expect(container.textContent).toBe('データなし');
    expect((container.firstElementChild as HTMLElement).style.height).toBe('84px');
  });

  it('キーボードでも年と値を読める', async () => {
    const svg = await draw([{ year: 2023, value: 1.1 }, { year: 2024, value: 1.2 }]);
    const slider = svg.querySelector('[role="slider"]')!;
    fireEvent.focus(slider);
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(document.getElementById('prefecture-map-tooltip')).toHaveTextContent('2023年');
    expect(slider.getAttribute('aria-valuenow')).toBe('2023');
  });
});

/**
 * 比べる基準の線 (都道府県の財政の比率と 47 都道府県の中央値など)。基準が線の範囲の外にあっても
 * 同じ縦軸で読めるように範囲へ含め、どの破線が何かを読み上げで伝える。
 */
describe('TrendChart referenceSeries', () => {
  it('基準の破線を描き、縦軸の範囲に基準の値を含める', () => {
    const { container } = render(
      <TrendChart
        axis="years"
        points={[{ year: 2023, value: 10 }, { year: 2024, value: 11 }]}
        referenceSeries={{ label: '47都道府県の中央値', points: [{ year: 2023, value: 20 }, { year: 2024, value: 21 }] }}
        label="兵庫県"
        unit="%"
      />,
    );
    const svg = container.querySelector('[data-chart="trend"]')!;
    expect(svg.querySelector('[data-series="reference"]')?.getAttribute('d')).toBeTruthy();
    expect(Number(svg.getAttribute('data-domain-max'))).toBeGreaterThanOrEqual(21);
    expect(svg.getAttribute('aria-label')).toContain('破線は47都道府県の中央値');
  });

  it('基準を 2 本渡すと、1 本目は破線・2 本目は点線で描き、読み上げに両方の名前を入れる', () => {
    const { container } = render(
      <TrendChart
        axis="years"
        points={[{ year: 2023, value: 10 }, { year: 2024, value: 11 }]}
        referenceSeries={[
          { label: '同じ類型の中央値', points: [{ year: 2023, value: 12 }, { year: 2024, value: 13 }] },
          { label: '全国の中央値', points: [{ year: 2023, value: 30 }, { year: 2024, value: 31 }] },
        ]}
        label="泊村"
      />,
    );
    const svg = container.querySelector('[data-chart="trend"]')!;
    const lines = svg.querySelectorAll('[data-series="reference"]');
    expect([...lines].map((line) => line.getAttribute('stroke-dasharray'))).toEqual(['4 3', '1.5 3']);
    expect(Number(svg.getAttribute('data-domain-max'))).toBeGreaterThanOrEqual(31);
    expect(svg.getAttribute('aria-label')).toContain('破線は同じ類型の中央値、点線は全国の中央値');
  });

  it('基準を渡さなければ破線を描かない', () => {
    const { container } = render(
      <TrendChart axis="years" points={[{ year: 2023, value: 10 }, { year: 2024, value: 11 }]} label="兵庫県" />,
    );
    expect(container.querySelector('[data-series="reference"]')).toBeNull();
  });
});

describe('TrendChart (将来の推計)', () => {
  it('推計の区間だけを破線で描き、最後の実績の点からつなぐ', () => {
    const points = [
      { year: 2020, value: 100 },
      { year: 2025, value: 90 },
      { year: 2050, value: 60 },
    ];
    const { container } = render(<TrendChart points={points} label="人口" unit="人" projectedAfterYear={2025} />);
    const solid = container.querySelector('[data-series="line"]')!.getAttribute('d')!;
    const projected = container.querySelector('[data-series="line-projected"]')!;
    expect(projected).toHaveAttribute('stroke-dasharray');
    // 実線の終点 = 破線の始点 (実績と推計の間に切れ目を作らない)
    expect(projected.getAttribute('d')!.split('L')[0]).toBe(`M${solid.split('L').at(-1)}`);
    expect(container.querySelector('svg')).toHaveAttribute('aria-label', expect.stringContaining('2050年（推計）'));
  });

  it('推計を指定しない図には破線の区間を描かない', () => {
    const { container } = render(<TrendChart points={[{ year: 2020, value: 1 }, { year: 2025, value: 2 }]} label="人口" />);
    expect(container.querySelector('[data-series="line-projected"]')).toBeNull();
  });
});
