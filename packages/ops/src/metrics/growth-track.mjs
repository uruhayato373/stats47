import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { datasetDir, datasetPath } from '../../../../config/datasets.mjs';
import { adYield28d } from './adsense-revenue.mjs';
import { readCsvParts } from './lib/csv-parts.cjs';
import { parseCsv } from './lib/measurement-cycle.mjs';
import { addDays, isoWeekOf, isoWeekRange, jstDateOf, EFFECT_WINDOW_DAYS } from './periods.mjs';

export const TARGET = 41140;
export const labels = {
  pending: '未照合',
  working: '準備中',
  blocked: '保留',
  released: '公開確認',
  d14: '14日確認',
  d28: '28日確認',
  d56: '56日確認',
  verified: '検証済',
  stop: '見送り',
};
const requireThat = (ok, message) => {
  if (!ok) throw Error(message);
};
const validDay = (day) => /^\d{4}-\d{2}-\d{2}$/.test(day) && addDays(day, 0) === day;
const closed = (state) => state === 'verified' || state === 'stop';

// 公開時点の起算日を保持。観測が遅れても以降の窓はずらさない。
export function progress(events, today) {
  let release = null,
    index = 0,
    previous = '';
  for (const e of events) {
    requireThat(validDay(e.date) && e.date >= previous && e.date <= today, e.id + ' 記録日が不正');
    previous = e.date;
    requireThat(
      Object.hasOwn(labels, e.state) && e.state !== 'pending' && e.decision?.trim() && e.evidence?.trim(),
      e.id + ' 状態・判断・証拠が必要'
    );
    if (e.state === 'released') {
      requireThat(!release, e.id + ' 前回の公開を判定してから再公開');
      release = e.date;
      index = 0;
    }
    if (e.state.startsWith('d')) {
      const days = EFFECT_WINDOW_DAYS[index];
      requireThat(
        release && days && e.state === 'd' + days && e.date >= addDays(release, days),
        e.id + ' 公開日または検証順が不正'
      );
      index++;
    }
    if (closed(e.state)) {
      requireThat(e.state === 'stop' || !release || index === EFFECT_WINDOW_DAYS.length, e.id + ' 公開後の検証が残っている');
      requireThat(e.next === null && e.due === null, e.id + ' 終了時は次回指定不要');
      release = null;
    } else {
      requireThat(e.next?.trim() && validDay(e.due) && e.due >= e.date, e.id + ' 次の作業と期限が必要');
    }
  }
  const last = events.at(-1);
  const milestone = release && EFFECT_WINDOW_DAYS[index] ? addDays(release, EFFECT_WINDOW_DAYS[index]) : null;
  return { state: last?.state ?? 'pending', done: closed(last?.state), milestone, next: last?.next, due: last?.due };
}

const numeric = (value) => value != null && String(value).trim() && Number.isFinite(Number(value)) && Number(value) >= 0;
const one = (rows, week) => {
  const match = rows.filter((row) => row.week === week);
  return match.length === 1 ? match[0] : null;
};

export function measure(week, ads, ga, overview, search) {
  const { sunday } = isoWeekRange(week);
  const end = addDays(sunday, -1),
    searchEnd = addDays(sunday, -3);
  const warnings = [];
  let pv = 0,
    sessions = 0,
    adsOk = true,
    gaOk = true;
  const weeks = [21, 14, 7, 0].map((offset) => {
    const anchor = addDays(sunday, -offset),
      key = isoWeekOf(anchor);
    const start = addDays(anchor, -7),
      finish = addDays(anchor, -1);
    const a = overview(key),
      g = one(ga, key);
    if (!(
      a?.status === 'complete' &&
      a.isFinalized === true &&
      a.currencyCode === 'JPY' &&
      a.periodStart === start &&
      a.periodEnd === finish &&
      numeric(one(ads, key)?.earnings)
    )) {
      warnings.push('AdSense 未確定 ' + key);
      adsOk = false;
    }
    if (
      g?.period_start === start &&
      g.period_end === finish &&
      g.missing_days === '0' &&
      numeric(g.pageviews_jp7d) &&
      numeric(g.sessions_jp7d)
    ) {
      pv += Number(g.pageviews_jp7d);
      sessions += Number(g.sessions_jp7d);
    } else {
      warnings.push('国内 GA4 欠測 ' + key);
      gaOk = false;
    }
    return key;
  });
  const yieldResult = adYield28d({ history: ads, weeks, pageviews28d: gaOk ? pv : null });
  const s = search?.rolling28d;
  const searchOk =
    search?.weekId === week &&
    s?.coverage?.status === 'complete' &&
    s.isFinalized === true &&
    s.periodEnd === searchEnd &&
    s.periodStart === addDays(searchEnd, -27) &&
    numeric(s.kpis?.clicks) &&
    numeric(s.kpis?.impressions);
  if (!searchOk) warnings.push('GSC 未確定 ' + week);
  return {
    week,
    end,
    earnings: adsOk ? weeks.reduce((sum, key) => sum + Number(one(ads, key).earnings), 0) : null,
    pv: gaOk ? pv : null,
    sessions: gaOk ? sessions : null,
    adYield: adsOk && yieldResult.status === 'ok' ? yieldResult.value : null,
    searchEnd,
    clicks: searchOk ? s.kpis.clicks : null,
    impressions: searchOk ? s.kpis.impressions : null,
    warnings,
  };
}

// クリック = 表示回数 × CTR。前後どちらを先に固定するかの2通りを平均する。
export function splitLoss(row) {
  const c0 = Number(row.previousClicks),
    c1 = Number(row.clicks),
    i0 = Number(row.previousImpressions),
    i1 = Number(row.impressions);
  if (!row.groups.includes('検索減少') || !row.previousClicks || !row.clicks || !(i0 > 0 && i1 > 0 && c0 - c1 >= 20))
    return null;
  const exposure = ((i1 - i0) * (c0 / i0 + c1 / i1)) / 2;
  return { exposure, ctr: c1 - c0 - exposure };
}

export function readGrowthBoard(root, today = jstDateOf()) {
  const read = (path) => readFileSync(join(root, path), 'utf8');
  const json = (path) => (existsSync(join(root, path)) ? JSON.parse(read(path)) : null);
  const csv = (id) => parseCsv(read(datasetPath(id)));
  const { phases, events } = JSON.parse(read(datasetPath('business.growth')));
  const history = JSON.parse(read(datasetPath('business.growth-weekly')));
  const actions = csv('business.growth-actions'),
    urls = csv('business.growth-opportunities');
  requireThat(
    phases.length === 5 &&
      phases.every((p, i) => validDay(p.due) && p.due > (phases[i - 1]?.due ?? '')) &&
      phases.at(-1).due === '2026-12-31',
    '工程・年末期限が不正'
  );
  requireThat(
    actions.length === 74 &&
      actions.every(
        (a, i) =>
          a.id === 'A' + String(i + 1).padStart(2, '0') &&
          phases[Number(a.phase) - 1] &&
          a.task &&
          a.kpi &&
          a.stop &&
          a.title &&
          a.plan &&
          /^P[012]$/.test(a.priority) &&
          /^[a-z0-9-]+$/.test(a.owner) &&
          existsSync(join(root, datasetDir('agent.definitions'), a.owner + '.md'))
      ),
    '74 施策の欠落・担当不明'
  );
  requireThat(
    new Set(urls.map((u) => u.url)).size === 136 &&
      urls.length === 136 &&
      urls.every(
        (u, i) =>
          u.id === 'U' + String(i + 1).padStart(3, '0') &&
          u.url.startsWith('https://stats47.jp/') &&
          u.groups &&
          (u.previousClicks === '' || u.clicks === ''
            ? u.delta === ''
            : u.delta !== '' && Number(u.clicks) - Number(u.previousClicks) === Number(u.delta))
      ),
    '136 URL の欠落・重複・基準値不整合'
  );
  const ids = new Set([...actions, ...urls].map((row) => row.id));
  for (const e of events) requireThat(ids.has(e.id), '不明な対象 ' + e.id);
  const ga = csv('ga4.history-finalized');
  const ads = parseCsv(read(datasetDir('adsense.reports') + '/history.csv'));
  const gsc = datasetDir('gsc.snapshots');
  const sunday = isoWeekRange(isoWeekOf(today)).sunday;
  const expected = isoWeekOf(sunday === today ? today : addDays(sunday, -7));
  const weeks = [...ads, ...ga]
    .map((r) => r.week)
    .concat(readdirSync(join(root, gsc)))
    .filter((w) => /^\d{4}-W\d{2}$/.test(w) && w <= expected);
  const week = weeks.sort().at(-1) ?? expected;
  const metrics = measure(
    week,
    ads,
    ga,
    (key) => json(datasetDir('adsense.snapshots') + '/' + key + '/manifest.json')?.jobs?.overview,
    json(gsc + '/' + week + '/summary.json')
  );
  if (week < expected) metrics.warnings.push('最新の保存週は ' + week + '。期待週 ' + expected + ' を確認');
  const path = gsc + '/' + week + '/pages.csv';
  const pages = new Map();
  if (metrics.clicks !== null && existsSync(join(root, path))) {
    for (const row of parseCsv(readCsvParts(join(root, path)))) if (numeric(row.clicks)) pages.set(row.page, Number(row.clicks));
  } else metrics.warnings.push('URL 別計測なし');
  function project(row, phase) {
    const entries = events.filter((e) => e.id === row.id);
    const info = progress(entries, today);
    const review =
      info.state !== 'blocked' && info.milestone && info.due && info.milestone < info.due ? info.milestone : info.due;
    const due = info.done ? null : (review ?? phases[Number(phase) - 1].due);
    return {
      ...row,
      ...info,
      phase,
      entries,
      due,
      overdue: Boolean(due && due < today),
      upcoming: Boolean(due && due <= addDays(today, 7)),
    };
  }
  const items = actions.map((a) => project(a, a.phase));
  const targets = urls.map((u) => ({
    ...project(u, u.groups.includes('検索減少') ? '2' : '3'),
    owner: u.groups.includes('検索') ? 'gsc-analyst' : 'ga4-analyst',
    task: u.groups.includes('検索減少')
      ? 'SEARCH-IMPRESSIONS-STEP-1112-01'
      : u.groups.includes('検索')
        ? 'SEARCH-EXISTING-PAGES-01'
        : 'PV-100K-LEVERS-01',
    current: pages.get(u.url) ?? null,
    loss: splitLoss(u),
  }));
  const all = [...items, ...targets];
  const snapshot = {
    date: today,
    ...metrics,
    events: events.length,
    reviewed: items.filter((x) => x.state === 'verified').length,
    stopped: items.filter((x) => x.state === 'stop').length,
    overdue: all.filter((x) => x.overdue).map((x) => x.id),
  };
  return { phases, items, targets, snapshot, history };
}
