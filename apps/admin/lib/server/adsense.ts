import 'server-only';
import {
  trialReport,
  desktopReport,
} from '@stats47/ops/metrics/lib/adsense-trial.mjs';

import {
  addDays,
  isoWeekOf,
  isoWeekRange,
} from '@stats47/ops/metrics/periods.mjs';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { fileExists, readCsv, readJson, wrap } from './state-io';

interface ExperimentLedger {
  observations: {
    date: string;
    site: string;
    autoAds: boolean;
    autoOptimize: boolean;
    autoApply: boolean;
    autoTrafficPct: number;
    blockedTests: number;
    formats: Record<string, string>;
    blocking: Record<string, string>;
    recommendations: number;
  }[];
  desktopJapan?: {
    week: string;
    start: string;
    end: string;
    observed: string;
    source: string;
    pv: number;
    imp: number;
    yen: number;
    rpm: number;
  }[];
  tests: {
    id: string;
    name: string;
    start: string;
    end: string;
    status: 'variant' | 'original' | 'inconclusive';
    note?: string;
    originalYen?: number;
    variantYen?: number;
    probabilityPct?: number;
    monthlyDeltaYen?: number;
    trafficPct: number;
    autoApply: boolean;
  }[];
  trial: {
    name: string;
    status: 'planned' | 'running' | 'blocked' | 'ended';
    control: string;
    variant: string;
    hypothesis: string;
    rules: string;
    baselineWeek: string;
    review: string;
    decision: string;
    autoApply: boolean;
    plannedStart: string;
    start?: string;
    id?: string;
    trafficPct?: number;
  };
}

type Job = {
  status: string;
  isFinalized: boolean;
  periodKind: string;
  source: string;
  periodStart: string;
  periodEnd: string;
  windowDays: number;
  currencyCode: string;
  rowCount: number;
  filters?: string[];
};
type Row = Record<string, string | number>;
function value(v: unknown) {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}
export function deviceMetrics(rows: Row[], code: string) {
  const matches = rows.filter((r) => r.PLATFORM_TYPE_CODE === code);
  if (matches.length !== 1) return null;
  const row = matches[0];
  const pv = value(row.PAGE_VIEWS),
    imp = value(row.IMPRESSIONS),
    yen = value(row.ESTIMATED_EARNINGS);
  if (pv === null || pv <= 0 || imp === null || imp < 0 || yen === null)
    return null;
  return {
    pv,
    imp,
    yen,
    rpm: (1000 * yen) / pv,
    density: imp / pv,
    impRpm: imp ? (1000 * yen) / imp : null,
    coverage: value(row.AD_REQUESTS_COVERAGE),
  };
}

export function readAdWeek(week: string) {
  const end = addDays(isoWeekRange(week).sunday, -1);
  const start = addDays(end, -6);
  const path = datasetDir('adsense.snapshots') + '/' + week + '/';
  if (!fileExists(path + 'manifest.json')) return null;
  const meta = readJson<{ jobs: Record<string, Job> }>(
    path + 'manifest.json'
  ).jobs;
  function rows(name: string) {
    const job = meta[name];
    const file = path + name + '.csv';
    if (
      !job ||
      job.source !== 'adsense-management-api-v2' ||
      job.status !== 'complete' ||
      job.periodKind !== 'finalized7d' ||
      !job.isFinalized ||
      job.currencyCode !== 'JPY' ||
      job.periodStart !== start ||
      job.periodEnd !== end ||
      job.windowDays !== 7 ||
      !fileExists(file)
    )
      return [];
    if (
      name === 'devices-jp'
        ? job.filters?.length !== 1 || job.filters[0] !== 'COUNTRY_CODE==JP'
        : job.filters?.length
    )
      return [];
    const data = readCsv(file);
    return data.length === job.rowCount ? data : [];
  }
  const devices = rows('devices'),
    placements = rows('placements-platforms'),
    formats = rows('formats-platforms');
  function metric(
    data: Row[],
    key: string,
    id: string,
    column = 'ESTIMATED_EARNINGS'
  ) {
    const a = data.filter(
      (r) => r.PLATFORM_TYPE_CODE === 'Desktop' && r[key] === id
    );
    return a.length === 1 ? value(a[0][column]) : null;
  }
  const vignette = formats.filter((r) => r.AD_FORMAT_CODE === 'INTERSTITIAL');
  const amounts = vignette.map((r) => value(r.ESTIMATED_EARNINGS));
  const file = datasetDir('ga4.snapshots') + '/' + week + '/summary.json';
  const ga = fileExists(file)
    ? readJson<{
        jpFinalized7d?: {
          source: string;
          periodStart: string;
          periodEnd: string;
          isFinalized: boolean;
          coverage: { status: string };
          kpis: { sessions: number; pageviews: number; engagementRate: number };
        };
      }>(file).jpFinalized7d
    : null;
  const k =
    ga?.source === 'ga4' &&
    ga.isFinalized &&
    ga.periodStart === start &&
    ga.periodEnd === end &&
    ga.coverage?.status === 'complete'
      ? ga.kpis
      : null;
  const pc = deviceMetrics(devices, 'Desktop');
  const autoImpressions = metric(
    placements,
    'AD_PLACEMENT_CODE',
    'AUTO_ADS',
    'IMPRESSIONS'
  );
  return {
    week,
    start,
    end,
    pc,
    autoCoverage: metric(
      placements,
      'AD_PLACEMENT_CODE',
      'AUTO_ADS',
      'AD_REQUESTS_COVERAGE'
    ),
    autoPerPage:
      pc && autoImpressions !== null ? autoImpressions / pc.pv : null,
    phone: deviceMetrics(devices, 'HighEndMobile'),
    jp: deviceMetrics(rows('devices-jp'), 'Desktop'),
    manual: metric(placements, 'AD_PLACEMENT_CODE', 'MANUAL'),
    auto: metric(placements, 'AD_PLACEMENT_CODE', 'AUTO_ADS'),
    vignette:
      amounts.length && amounts.every((v): v is number => v !== null)
        ? amounts.reduce((sum, n) => sum + n, 0)
        : null,
    pcVignette: metric(formats, 'AD_FORMAT_CODE', 'INTERSTITIAL'),
    pages:
      k && k.sessions > 0 && value(k.pageviews) !== null
        ? k.pageviews / k.sessions
        : null,
    engagement: value(k?.engagementRate),
  };
}

export function adReview(latest?: string) {
  return wrap(() => {
    const ledger = readJson<ExperimentLedger>(
      datasetPath('adsense.experiments')
    );
    const observation = ledger.observations.at(-1);
    if (!observation) throw Error('設定の観測記録がありません。');
    const trial = ledger.trial;
    if (
      trial.status === 'running' &&
      (!trial.id ||
        !trial.start ||
        trial.autoApply !== false ||
        ledger.tests.some((t) => t.id === trial.id))
    )
      throw Error(
        '実行中テストのID・開始日・自動適用の設定を確認してください。'
      );
    const weeks = [
      trial.baselineWeek,
      ...(ledger.desktopJapan ?? []).map((r) => r.week),
    ];
    if (latest && /^20\d\d-W\d\d$/.test(latest)) {
      weeks.push(isoWeekOf(addDays(isoWeekRange(latest).sunday, -7)), latest);
    }
    const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    const csv = (path: string) => (fileExists(path) ? readCsv(path) : []);
    const json = (path: string) => (fileExists(path) ? readJson(path) : null);
    return {
      evaluation: trialReport(ledger, today, csv, json),
      desktop: desktopReport(ledger, latest, csv, json),
      ...ledger,
      observation,
      today,
      weeks: [...new Set(weeks)].sort().map((week) => {
        const data = readAdWeek(week);
        const records = ledger.desktopJapan?.filter(
          (r) =>
            r.week === week && r.start === data?.start && r.end === data.end
        );
        const manual = !data?.jp && records?.length === 1 ? records[0] : null;
        return { week, data, manual };
      }),
    };
  });
}
