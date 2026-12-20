import {
  addDays,
  isoWeekOf,
  isoWeekRange,
  jstDateOf,
} from '../../metrics/periods.mjs';
import { MEASUREMENT_REPORTS } from '../../metrics/lib/journey-ga4-reports.mjs';

import { SITE } from '../../../../types/mirror/site-config.cjs';

export const adSource =
  'Google AdSense account (' + SITE.adsenseClientId.replace(/^ca-/, '') + ')';
const adMetrics = ['publisherAdImpressions', 'totalAdRevenue'];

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
function checkedRows(data, report) {
  const meta = data.metadata;
  const rows = data.rows ?? [];
  if (
    meta?.timeZone !== 'Asia/Tokyo' ||
    meta.subjectToThresholding ||
    meta.schemaRestrictionResponse?.activeMetricRestrictions?.length ||
    meta.dataLossFromOtherRow ||
    meta.samplingMetadatas?.length ||
    (data.rowCount ?? 0) !== rows.length ||
    data.dimensionHeaders?.map((h) => h.name).join() !== report.dims.join() ||
    data.metricHeaders?.map((h) => h.name).join() !== report.metrics.join()
  )
    throw Error('GA4集計が不完全です');
  for (const row of rows) {
    if (
      row.dimensionValues.length !== report.dims.length ||
      row.dimensionValues.some(
        (v) => typeof v.value !== 'string' || v.value.includes('|')
      )
    )
      throw Error('GA4の集計軸が不正です');
  }
  return rows;
}

export function parseTraffic(data, report, targets) {
  const rows = checkedRows(data, report);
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

// 広告イベントに限定すると訪問とPVの分母が欠ける。期間・流入・対象ページだけを共通にする。
export function adsRequest(request) {
  return {
    ...request,
    currencyCode: 'JPY',
    metrics: adMetrics.map((name) => ({ name })),
    dimensionFilter: {
      andGroup: {
        expressions: [
          ...request.dimensionFilter.andGroup.expressions,
          {
            filter: {
              fieldName: 'adSourceName',
              stringFilter: {
                matchType: 'EXACT',
                value: adSource,
                caseSensitive: true,
              },
            },
          },
        ],
      },
    },
  };
}

export function checkedAds(ad) {
  if (ad == null) return null;
  if (
    ad.source !== adSource ||
    ad.currency !== 'JPY' ||
    !Number.isSafeInteger(ad.impressions) ||
    ad.impressions < 0 ||
    !Number.isFinite(ad.yen) ||
    ad.yen < 0
  )
    throw Error('AdSenseの配信元・通貨・広告指標を確認');
  return ad;
}

export function parseAds(data) {
  const rows = checkedRows(data, {
    dims: MEASUREMENT_REPORTS['sns-inbound'].dims,
    metrics: adMetrics,
  });
  if (
    data.metadata.currencyCode !== 'JPY' ||
    data.metricHeaders[1].type !== 'TYPE_CURRENCY'
  )
    throw Error('広告収益は日本円で取得');
  const result = new Map();
  for (const r of rows) {
    const key = r.dimensionValues.map((v) => v.value).join('|');
    const [impressions, yen] = r.metricValues.map((v) => v.value);
    if (
      result.has(key) ||
      r.metricValues.length !== 2 ||
      !natural(impressions) ||
      typeof yen !== 'string' ||
      !/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(yen)
    )
      throw Error('広告収益の重複・異常値');
    result.set(
      key,
      checkedAds({
        source: adSource,
        currency: 'JPY',
        impressions: Number(impressions),
        yen: Number(yen),
      })
    );
  }
  return result;
}

export function needsTraffic(sample, today, due) {
  if (today < due) return false;
  if (!sample) return true;
  const { traffic, ads } = sample;
  return (
    (!traffic || (!ads && (traffic.sessions > 0 || traffic.views > 0))) &&
    today > jstDateOf(sample.at) &&
    today <= addDays(due, 3)
  );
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
      let ads = new Map();
      let failed = false;
      if (result.some((r) => r.traffic?.sessions || r.traffic?.views)) {
        try {
          ads = parseAds(await report(adsRequest(request)));
        } catch {
          failed = true;
          errors.push(
            '国内AdSenseの集計を確認 ' +
              periodStart +
              '〜' +
              periodEnd +
              ' #' +
              targets.map((p) => p.id).join(',')
          );
        }
      }
      result.forEach((item, i) => {
        // 再照会で行が消えた場合も、前回の流入観測を空欄で上書きしない。
        if (!item.traffic && targets[i].priorTraffic) return;
        const requested = Boolean(
          item.traffic?.sessions || item.traffic?.views
        );
        inbound.push({
          ads: requested ? (ads.get(item.key) ?? null) : null,
          ...(requested && failed ? { adsFailed: true } : {}),
          ...item,
          ...(pagePath ? { pagePath } : {}),
          days,
          periodStart,
          periodEnd,
          at: new Date(clock()).toISOString(),
          postedAt: targets[i].posted_at,
          url: targets[i].post_url,
        });
      });
    } catch {
      errors.push(
        '国内GA4の認証・集計を確認 ' + w.periodStart + '〜' + w.periodEnd
      );
    }
  }
  return { inbound, errors };
}
