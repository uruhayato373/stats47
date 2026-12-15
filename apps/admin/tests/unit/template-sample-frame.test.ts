import { describe, expect, it } from 'vitest';
import { SAMPLE_FRAME, fitTitleSize, textWidth } from '../../lib/template-sample-frame';
import { TEMPLATE_MIN_FONT_SIZE } from '../../../remotion/src/features/data-cards/chart-theme';

describe('fitTitleSize', () => {
  it('公開中の長い題 (2026-12-14 に枠の右端を越えた図の題) を枠に収める', () => {
    const title = 'ケアマネジャーの平均年収（都道府県・2023年）ランキング';
    const size = fitTitleSize(title);
    expect(SAMPLE_FRAME.left + textWidth(title, size)).toBeLessThanOrEqual(SAMPLE_FRAME.right);
  });

  it('型の文字の下限より小さくしない', () => {
    expect(fitTitleSize('あ'.repeat(60))).toBe(TEMPLATE_MIN_FONT_SIZE);
  });

  it('短い題は既定の大きさのまま', () => {
    expect(fitTitleSize('人口')).toBe(72);
  });
});
