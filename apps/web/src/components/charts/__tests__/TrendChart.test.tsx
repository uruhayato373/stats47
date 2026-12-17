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
