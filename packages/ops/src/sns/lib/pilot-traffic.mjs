import {
  addDays,
  isoWeekOf,
  isoWeekRange,
  jstDateOf,
} from '../../metrics/periods.mjs';
import { MEASUREMENT_REPORTS } from '../../metrics/lib/journey-ga4-reports.mjs';

export function tag(p) {
  try {
    const u = new URL(p.utm_url);
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
    if (!keys.every((k) => u.searchParams.getAll(k).length === 1)) return null;
    return keys.map((k) => u.searchParams.get(k)).join('|');
  } catch {
    return null;
  }
}

export function periods(postedAt) {
  const day = jstDateOf(postedAt);
  const end = addDays(isoWeekRange(isoWeekOf(day)).sunday, 6);
  return [
    {
      days: 7,
      periodStart: day,
      periodEnd: addDays(day, 6),
      due: addDays(day, 8),
    },
    {
      days: 28,
      periodStart: addDays(end, -27),
      periodEnd: end,
      due: addDays(end, 7),
    },
  ];
}

export const natural = (v) =>
  /^(0|[1-9]\d*)$/.test(v) && Number.isSafeInteger(Number(v));
export function parseTraffic(data, report, targets) {
  const meta = data.metadata;
  const rows = data.rows ?? [];
  if (
    meta?.timeZone !== 'Asia/Tokyo' ||
    meta.subjectToThresholding ||
    meta.dataLossFromOtherRow ||
    meta.samplingMetadatas?.length ||
    (data.rowCount ?? 0) !== rows.length ||
    data.dimensionHeaders?.map((h) => h.name).join() !== report.dims.join() ||
    data.metricHeaders?.map((h) => h.name).join() !== report.metrics.join()
  )
    throw Error('GA4集計が不完全です');
  const result = new Map();
  for (const r of rows) {
    const key = r.dimensionValues.map((v) => v.value).join('|');
    const values = r.metricValues.map((v) => v.value);
    if (result.has(key) || values.length !== 3 || !values.every(natural))
      throw Error('GA4の重複・異常値');
    const [sessions, engaged, views] = values.map(Number);
    if (engaged > sessions) throw Error('GA4の関与数が不正');
    result.set(key, { sessions, engaged, views });
  }
  return targets.map((p) => ({
    id: p.id,
    key: tag(p),
    traffic: result.get(tag(p)) ?? null,
  }));
}

export async function collectTraffic(groups, report, clock) {
  const inbound = [],
    errors = [];
  const spec = MEASUREMENT_REPORTS['sns-inbound'];
  for (const { w, targets, pagePath } of groups.values()) {
    try {
      const request = spec.request(w);
      request.dimensionFilter.andGroup.expressions.push({
        filter: {
          fieldName: 'sessionCampaignName',
          inListFilter: {
            caseSensitive: true,
            values: targets.map((p) =>
              new URL(p.utm_url).searchParams.get('utm_campaign')
            ),
          },
        },
      });
      if (pagePath)
        request.dimensionFilter.andGroup.expressions.push({
          filter: {
            fieldName: 'pagePath',
            stringFilter: {
              matchType: 'EXACT',
              value: pagePath,
              caseSensitive: true,
            },
          },
        });
      const data = await report(request);
      const result = parseTraffic(data, spec, targets);
      const { days, periodStart, periodEnd } = w;
      result.forEach((item, i) =>
        inbound.push({
          ...item,
          ...(pagePath ? { pagePath } : {}),
          days,
          periodStart,
          periodEnd,
          at: new Date(clock()).toISOString(),
          postedAt: targets[i].posted_at,
          url: targets[i].post_url,
        })
      );
    } catch {
      errors.push(
        '国内GA4の認証・集計を確認 ' + w.periodStart + '〜' + w.periodEnd
      );
    }
  }
  return { inbound, errors };
}
