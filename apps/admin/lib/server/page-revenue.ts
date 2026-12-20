import 'server-only';
import { readCatalogPages } from '@stats47/ops/content-types/content-types-io.mjs';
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
import { cached, readText, readCsv, readJson, TTL, wrap } from './state-io';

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
    let unavailable = false;
    try {
      adRows = await readPageRevenue(week, readText(ads));
    } catch {
      unavailable = true;
    }
    return wrap(() => {
      const gsc = datasetDir('gsc.snapshots') + '/' + week + '/';
      const ga = datasetDir('ga4.snapshots') + '/' + week + '/pages-clean';
      const days = resolvePeriods({ source: 'ga4', week }).rolling28d;
      const period = resolvePeriods({ source: 'adsense', week }).finalized7d;
      const searchPeriod = resolvePeriods({ source: 'gsc', week }).finalized7d;
      const meta = readJson<FileMeta>(ga + '.meta.json');
      const gscMeta = readJson<{ finalized7d: FileMeta }>(
        gsc + 'summary.json'
      ).finalized7d;
      const pvRows = readCsv(ga + '.csv');
      if (
        meta.status !== 'ok' ||
        meta.countryFilter !== 'Japan' ||
        meta.rowCount !== pvRows.length ||
        meta.periodStart !== days.periodStart ||
        meta.periodEnd !== days.periodEnd ||
        !gscMeta.isFinalized ||
        gscMeta.periodStart !== searchPeriod.periodStart ||
        gscMeta.periodEnd !== searchPeriod.periodEnd
      )
        throw Error('検索と閲覧の取得期間・件数を確認');
      const traffic = unique(pvRows, 'pagePath');
      const search = unique(readCsv(gsc + 'pages-finalized7d.csv'), 'page');
      const revenue = unique(adRows, 'page_id');
      const pages: Page[] = readCatalogPages(projectRoot());
      const rows = pages
        .filter((p) => p.published)
        .map((p) => {
          const s = search.get(SITE + p.href),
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
            jp: measuredNumber(traffic.get(p.href)?.screenPageViews),
            pv,
            yen,
            rpm: pv && yen != null ? (yen * 1000) / pv : null,
          };
        });
      return {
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
