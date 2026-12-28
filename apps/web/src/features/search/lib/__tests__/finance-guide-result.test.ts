import { describe, expect, it } from 'vitest';

import { financeGuideResult } from '../finance-guide-result';

describe('サイト内検索の地方財政講座への案内', () => {
  it('講座全体と用語ごとの講を区別し、表記や読みでも検索できる', () => {
    expect(financeGuideResult('地方財政 講座')?.href).toBe('/themes/local-finance/guide');
    expect(financeGuideResult('地方交付税')?.href).toBe('/themes/local-finance/guide#lesson-7');
    expect(financeGuideResult('けいじょうしゅうしひりつ')).toEqual(financeGuideResult('経常収支比率'));
    expect(financeGuideResult('住民１人当たり額')?.href).toContain('#lesson-7');
    expect(financeGuideResult('所得税率')).toBeNull();
  });
});
