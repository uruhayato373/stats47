import { expect, it } from 'vitest';
import { relatedCards } from '@/lib/server/page-audit';
import { unitIndex } from '@/lib/server/ad-unit-results';
import { kpiPeriod } from '@/lib/kpi-period';

it('検索と広告で集計期間が異なる', () => {
  expect(kpiPeriod('weekly-revenue', '円', '2026-W50')).toBe(
    '2026-12-06 〜 2026-12-12 · 7日'
  );
  expect(kpiPeriod('search-clicks', '28日', '2026-W50')).toContain('12-10');
});
it('同一枠の重複や未照合の広告枠を配置の実績にしない', () => {
  const unit = {
    code_slot: '01',
    match_status: 'matched',
    earnings: 0,
    impressions: 4,
    viewability: 0.5,
  };
  expect(unitIndex([unit]).get('01')).toEqual({
    earnings: 0,
    impressions: 4,
    visibility: 50,
  });
  expect(unitIndex([unit, unit]).get('01')).toBeNull();
  expect(unitIndex([{ ...unit, match_status: 'unmatched' }]).size).toBe(0);
});
it('関連記事は同じ型・端末の表示を分母にし、片方の欠測をゼロにしない', () => {
  const shown = {
    date: 20261208,
    nav_surface: 'rail',
    deviceCategory: 'desktop',
    eventName: 'nav_impression',
    eventCount: 8,
    card_variant: 'related-articles-list',
    pagePath: '/ranking/test',
  };
  const click = { ...shown, eventName: 'nav_click', eventCount: 2 };
  const rows = relatedCards(
    [shown, click, { ...shown, deviceCategory: 'mobile' }],
    '2026-12-01',
    '2026-12-10',
    ''
  );
  expect(rows?.map((x) => x.rate)).toEqual([25, null]);
  expect(relatedCards([shown], '2026-12-09', '2026-12-10', '')).toBeNull();
});
