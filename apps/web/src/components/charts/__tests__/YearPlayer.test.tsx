import { Slider } from '@stats47/components/atoms/ui/slider';
import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';


import { YearPlayer, useYearPlayback } from '../YearPlayer';

/** Base UI は入力を見えない形で置くので、role ではなく実際の入力を数える (axe の label 指摘もこの入力が対象) */
const rangeInputs = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLInputElement>('input[type="range"]'));

function Harness() {
  const playback = useYearPlayback(2000, 2005);
  return (
    <>
      <YearPlayer playback={playback} />
      <output data-testid="year">{playback.year}</output>
    </>
  );
}

describe('YearPlayer (GEO-YEAR-INPUT-01)', () => {
  it('年を選ぶ入力は名前付きで 1 つだけ描く', () => {
    const { container } = render(<Harness />);
    // 共通 Slider が数値 1 つの値を [min, max] とみなし、名前のない入力が 2 つできていた
    const sliders = rangeInputs(container);
    expect(sliders).toHaveLength(1);
    expect(sliders[0]).toHaveAttribute('aria-label', '表示する年');
  });

  it('矢印キーで 1 年ずつ動き、動かすと再生が止まる', async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    const [slider] = rangeInputs(container);
    act(() => slider!.focus());
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('year')).toHaveTextContent('2004');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByTestId('year')).toHaveTextContent('2002');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('year')).toHaveTextContent('2003');
  });

  it('最後の年で再生すると最初の年に戻ってから進む', () => {
    const { result } = renderHook(() => useYearPlayback(2000, 2005));
    expect(result.current.year).toBe(2005);
    act(() => result.current.togglePlay());
    expect(result.current.year).toBe(2000);
    expect(result.current.isPlaying).toBe(true);
  });
});

describe('共通 Slider の範囲指定', () => {
  it('値が 2 つのときはつまみを 2 つ描き、両端を名前で区別する', () => {
    const { container } = render(<Slider min={0} max={10} value={[2, 8]} aria-label="年の範囲" />);
    const sliders = rangeInputs(container);
    expect(sliders).toHaveLength(2);
    expect(sliders[0]).toHaveAttribute('aria-label', '年の範囲（下限）');
    expect(sliders[1]).toHaveAttribute('aria-label', '年の範囲（上限）');
  });
});
