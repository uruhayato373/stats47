import 'server-only';
import { revenueCatalog } from '@stats47/ops/metrics/revenue-catalog';
import {
  PAGE_SURFACES_SNAPSHOT_FILE,
  PAGE_SURFACE_LABELS,
} from '@stats47/ops/metrics/lib/adsense-page-types.mjs';
import { classifyPageSurface } from '@stats47/ops/metrics/page-type.mjs';
import { measuredNumber } from '@stats47/ops/metrics/decision-report.mjs';
import { resolvePeriods } from '@stats47/ops/metrics/periods.mjs';
import { datasetDir } from '../../../../config/datasets.mjs';
import { projectRoot, SITE } from './project-root';
import { readPageRevenue } from '@stats47/ops/metrics/private-page-revenue.mjs';
import {
  cached,
  hasError,
  readText,
  readCsv,
  readJson,
  TTL,
  wrap,
} from './state-io';

type Page = { id: string; href: string; title: string; published: boolean };
type FileMeta = {
  periodStart: string;
  periodEnd: string;
  isFinalized?: boolean;
  status?: string;
  countryFilter?: string;
  rowCount?: number;
};
type Csv = ReturnType<typeof readCsv>;

function unique(rows: Csv, key: string) {
  const index = new Map<string, Csv[number]>();
  for (const row of rows) {
    const id = String(row[key]);
    if (!id || index.has(id)) throw Error('同じページの記録が重複しています');
    index.set(id, row);
  }
  return index;
}

export function pagePortfolio(week: string) {
  return cached('page-portfolio:' + week, TTL.weekly, async () => {
    const ads =
      datasetDir('adsense.snapshots') +
      '/' +
      week +
      '/' +
      PAGE_SURFACES_SNAPSHOT_FILE;
    let adRows: Csv = [];
    let unavailable: string | null = null;
    try {
      adRows = await readPageRevenue(week, readText(ads));
    } catch (e) {
      unavailable = e instanceof Error ? e.message : String(e);
    }
    return wrap(() => {
      const gsc = datasetDir('gsc.snapshots') + '/' + week + '/';
      const ga = datasetDir('ga4.snapshots') + '/' + week + '/pages-clean';
      const days = resolvePeriods({ source: 'ga4', week }).rolling28d;
      const period = resolvePeriods({ source: 'adsense', week }).finalized7d;
      const searchPeriod = resolvePeriods({ source: 'gsc', week }).rolling28d;
      // 検索と国内PVは同じ28日の長さで比べる。古い週には記録が無いことがある。別期間を代用せず、影響する列だけを空欄にする。
      const traffic = wrap(() => {
        const meta = readJson<FileMeta>(ga + '.meta.json');
        const pvRows = readCsv(ga + '.csv');
        if (
          meta.status !== 'ok' ||
          meta.countryFilter !== 'Japan' ||
          meta.rowCount !== pvRows.length ||
          meta.periodStart !== days.periodStart ||
          meta.periodEnd !== days.periodEnd
        )
          throw Error('国内PVの取得期間・件数を確認');
        return unique(pvRows, 'pagePath');
      });
      const search = wrap(() => {
        const meta = readJson<{ rolling28d: FileMeta }>(
          gsc + 'summary.json'
        ).rolling28d;
        if (
          !meta.isFinalized ||
          meta.periodStart !== searchPeriod.periodStart ||
          meta.periodEnd !== searchPeriod.periodEnd
        )
          throw Error('検索の確定期間を確認');
        return unique(readCsv(gsc + 'pages.csv'), 'page');
      });
      const revenue = unique(adRows, 'page_id');
      const pages: Page[] = revenueCatalog(projectRoot());
      const rows = pages
        .filter((p) => p.published)
        .map((p) => {
          const s = hasError(search) ? undefined : search.get(SITE + p.href),
            a = revenue.get(p.id);
          const pv = measuredNumber(a?.page_views),
            yen = measuredNumber(a?.revenue_yen);
          const key = classifyPageSurface(
            p.href
          ) as keyof typeof PAGE_SURFACE_LABELS;
          return {
            id: p.id,
            path: p.href,
            title: p.title,
            surface: PAGE_SURFACE_LABELS[key],
            clicks: measuredNumber(s?.clicks),
            impressions: measuredNumber(s?.impressions),
            jp: hasError(traffic)
              ? null
              : measuredNumber(traffic.get(p.href)?.screenPageViews),
            pv,
            yen,
            rpm: pv && yen != null ? (yen * 1000) / pv : null,
          };
        });
      const surfaces = adRows.length ? readCsv(ads) : [];
      const sum = (xs: Array<number | null>) =>
        xs.length && !xs.includes(null)
          ? xs.reduce<number>((acc, n) => acc + (n ?? 0), 0)
          : null;
      const linked = rows.filter((r) => r.yen != null);
      const coverage = {
        views: sum(linked.map((r) => r.pv)),
        yen: sum(linked.map((r) => r.yen)),
        totalViews: sum(surfaces.map((r) => measuredNumber(r.page_views))),
        totalYen: sum(surfaces.map((r) => measuredNumber(r.revenue_yen))),
      };
      return {
        missing: [
          hasError(search) && '検索の28日',
          hasError(traffic) && '国内PVの28日',
        ].filter(Boolean),
        coverage,
        rows,
        days,
        period,
        searchPeriod,
        unavailable,
        hasRevenue: rows.some((r) => r.yen != null),
      };
    });
  });
}
