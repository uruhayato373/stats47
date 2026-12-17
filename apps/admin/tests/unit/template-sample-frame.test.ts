import { describe, expect, it } from 'vitest';
import { SAMPLE_FRAME, fitTitleSize, noteLines, sampleFrame, textWidth } from '../../lib/template-sample-frame';
import { findImageTypeCopyDefects } from '../../../../packages/svg-builder/src/lint/svg-lint.mjs';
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

  it('ローマ数字・下付き・演算記号を含む題も、公開前の検査が数える幅で枠に収まる', () => {
    for (const title of ['勤労者世帯の第Ⅴ階級の取り分', '運輸部門のCO₂排出量推計ランキング', '訪日比率（外国人 ÷ 合計）ランキング']) {
      expect(findImageTypeCopyDefects(sampleFrame({ title, meta: '2024年', source: 'テスト', body: '' })), title).toEqual([]);
    }
  });

  it('短い題は既定の大きさのまま', () => {
    expect(fitTitleSize('人口')).toBe(72);
  });
});

describe('図の説明の行 (枠の右端で切れない)', () => {
  it('1 行に入る説明はそのまま 1 行にする', () => {
    expect(noteLines('都道府県庁所在市の二人以上世帯')).toEqual(['都道府県庁所在市の二人以上世帯']);
  });
  it('長い説明は同点の注記の前で 2 行に折る', () => {
    expect(noteLines('都道府県庁所在市の二人以上世帯の消費支出に占める食料費の割合 / 5位は2市が同点（図は1市）'))
      .toEqual(['都道府県庁所在市の二人以上世帯の消費支出に占める食料費の割合', '5位は2市が同点（図は1市）']);
  });
  it('2 行にも入らない説明は枠の中で「…」にする', () => {
    const lines = noteLines('あ'.repeat(90));
    expect(lines).toHaveLength(2);
    for (const line of lines) expect(textWidth(line, 30)).toBeLessThanOrEqual(SAMPLE_FRAME.right - SAMPLE_FRAME.left);
    expect(lines[1].endsWith('…')).toBe(true);
  });
});
