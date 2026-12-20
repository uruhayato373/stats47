// 管理画面・週次監査・施策選定で共用。入力は保存済みの台帳だけ。
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { parseCsv } from './lib/measurement-cycle.mjs';
import {
  summarizePageSurfaceWindow,
  PAGE_TYPES_HISTORY_FILE,
  PAGE_SURFACES_HISTORY_FILE,
} from './lib/adsense-page-types.mjs';
import {
  addDays,
  isoWeekOf,
  isoWeekRange,
  jstDateOf,
  resolvePeriods,
} from './periods.mjs';
import { computeGrowthLevers, validateHistoryWindow } from './growth-levers.mjs';

export function measuredNumber(value) {
  if (!['number', 'string'].includes(typeof value) || !String(value).trim())
    return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function historyTables(read) {
  const history = (name) =>
    parseCsv(read(datasetDir('adsense.reports') + '/' + name));
  return {
    rows: history(PAGE_TYPES_HISTORY_FILE),
    surfaces: history(PAGE_SURFACES_HISTORY_FILE),
  };
}

export function readGrowth(read, cards, week) {
  return computeGrowthLevers({ ...historyTables(read), cards, week });
}

export function readSurfaceWindow(read, weekCount = 4) {
  const tables = historyTables(read);
  if (!tables.surfaces.length) return null;
  // 最新の投資判断に使う窓と同じ整合検査。過去の分類変更前の履歴は書き換えない。
  validateHistoryWindow(tables);
  return summarizePageSurfaceWindow(tables.surfaces, weekCount);
}

// 前週の単価でPVの差を評価し、残差を単価・構成の差とする。増減の内訳であり、原因の推定ではない。
export function breakdown(previous, current) {
  if (!previous || !current || !(previous.pv > 0 && current.pv > 0))
    return null;
  const difference = current.yen - previous.yen;
  const volume = ((current.pv - previous.pv) * previous.yen) / previous.pv;
  return { difference, volume, price: difference - volume };
}

export function adWindow(rows, manifest, week, job = 'overview') {
  const meta = manifest?.jobs?.[job];
  const { periodStart, periodEnd } = resolvePeriods({
    source: 'adsense',
    week,
  }).finalized7d;
  const records = rows.filter((r) => r.week === week);
  if (
    manifest?.week !== week ||
    meta?.status !== 'complete' ||
    meta.periodKind !== 'finalized7d' ||
    meta.isFinalized !== true ||
    meta.source !== 'adsense-management-api-v2' ||
    meta.currencyCode !== 'JPY' ||
    meta.periodStart !== periodStart ||
    meta.periodEnd !== periodEnd ||
    meta.windowDays !== 7 ||
    records.length !== meta.rowCount ||
    !records.length
  )
    throw Error(week + ' AdSense ' + job + ' の期間・件数・取得状態を確認');
  return records;
}

export function decisionReport(read, cards, now = Date.now()) {
  const report = readGrowth(read, cards);
  const { week } = report;
  const cycle = JSON.parse(read(datasetPath('business.measurement-cycle')));
  const today = jstDateOf(now);
  if (week !== cycle.week)
    throw Error(
      '計測サイクル ' + cycle.week + ' と掲載面 ' + week + ' の更新週が不一致'
    );
  const ads = parseCsv(read(datasetDir('adsense.reports') + '/history.csv'));
  const latest = ads
    .map((r) => r.week)
    .sort()
    .at(-1);
  if (latest !== week)
    throw Error('AdSense ' + latest + ' と掲載面 ' + week + ' が不一致');
  const previousWeek = isoWeekOf(addDays(isoWeekRange(week).monday, -7));
  const period = resolvePeriods({ source: 'adsense', week, now }).finalized7d;
  const official = (w) => {
    const manifest = JSON.parse(
      read(datasetDir('adsense.snapshots') + '/' + w + '/manifest.json')
    );
    const records = adWindow(ads, manifest, w);
    const pv = measuredNumber(records[0].page_views);
    const yen = measuredNumber(records[0].earnings);
    if (
      records.length !== 1 ||
      pv == null ||
      !Number.isSafeInteger(pv) ||
      yen == null
    )
      throw Error(w + ' AdSense のPV・収益を確認');
    return { pv, yen, rpm: pv ? (1000 * yen) / pv : null };
  };
  const current = official(week);
  const previous = official(previousWeek);
  const ga = parseCsv(read(datasetPath('ga4.history-finalized'))).filter(
    (r) => r.week === week
  );
  const jp = ga[0];
  const visits = measuredNumber(jp?.sessions_jp7d);
  const views = measuredNumber(jp?.pageviews_jp7d);
  if (
    ga.length !== 1 ||
    jp.period_start !== period.periodStart ||
    jp.period_end !== period.periodEnd ||
    measuredNumber(jp.missing_days) !== 0 ||
    visits == null ||
    views == null
  )
    throw Error(week + ' 国内GA4の7日集計に欠測または期間ずれ');
  const gaWindow = resolvePeriods({ source: 'ga4', week, now }).rolling28d;
  const source = cycle.sources.ga4;
  const journeyValid =
    source?.status === 'ok' &&
    source.periodStart === gaWindow.periodStart &&
    source.periodEnd === gaWindow.periodEnd;
  const stale = today > addDays(period.periodEnd, 14);
  const trial = JSON.parse(read(datasetPath('adsense.experiments'))).trial;
  const checks = Object.entries(cycle.sources).map(([source, s]) => ({
    source,
    status: s.status,
    detail: s.detail,
  }));
  return {
    week,
    previousWeek,
    period,
    stale,
    checks,
    trial,
    report,
    current,
    previous,
    delta: breakdown(previous, current),
    jp: { visits, views, depth: visits ? views / visits : null },
    journey: journeyValid ? cycle.journey : null,
    nav: journeyValid ? cycle.navCoverage : null,
    engine: cycle.engine,
  };
}

// 台帳の現在の期限と、週次の機械判定は別々に表示する。未判定を失敗にしない。
/** @param {Array<{id:string,title:string,kpis:string[]|null,owner:string,due:string,status:string,hasTarget:boolean,outOfScope:boolean}>} rows
 * @param {{week:string,verdicts:Array<{subjectId:string,label:string,reason:string}>}|null} verdicts */
export function reviewQueue(rows, verdicts, week, today = jstDateOf()) {
  const seen = new Set();
  const results =
    verdicts?.week === week && Array.isArray(verdicts.verdicts)
      ? verdicts.verdicts
      : [];
  return rows
    .map((row) => {
      if (seen.has(row.id)) throw Error('施策ID重複 ' + row.id);
      seen.add(row.id);
      const matches = results.filter((v) => v.subjectId === row.id);
      const verdict = matches.length === 1 ? matches[0] : null;
      const due = /^\d{4}-\d{2}-\d{2}$/.test(row.due) ? row.due : null;
      return {
        id: row.id,
        title: row.title.split('[')[0],
        kpis: row.kpis,
        owner: row.owner,
        due,
        ready: due != null && due <= today,
        status: row.status,
        label: verdict?.label ?? null,
        reason: verdict?.reason ?? null,
        check: row.outOfScope
          ? '個別判定'
          : !row.hasTarget
            ? '目標を確認'
            : matches.length > 1
              ? '判定が複数'
              : !verdict
                ? '判定記録なし'
                : '記録あり',
      };
    })
    .sort(
      (a, b) =>
        (a.due ?? '9999').localeCompare(b.due ?? '9999') ||
        a.id.localeCompare(b.id)
    );
}
