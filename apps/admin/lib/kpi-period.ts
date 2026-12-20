import { isoWeekRange, resolvePeriods } from '@stats47/ops/metrics/periods.mjs';

export function kpiPeriod(id: string, unit: string, week: string) {
  const source =
    id === 'search-clicks'
      ? 'gsc'
      : id === 'weekly-revenue'
        ? 'adsense'
        : 'ga4';
  if (id === 'paid-purchases') {
    const { monday, sunday } = isoWeekRange(week);
    return monday + ' 〜 ' + sunday + ' · 7日';
  }
  if (
    !unit.includes('28日') &&
    !['site-circulation-rate', 'ad-yield', 'weekly-revenue'].includes(id)
  )
    return week + ' 時点';
  const ranges = resolvePeriods({ source, week });
  const p = id === 'weekly-revenue' ? ranges.finalized7d : ranges.rolling28d;
  return p.periodStart + ' 〜 ' + p.periodEnd + ' · ' + p.windowDays + '日';
}
