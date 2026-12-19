// AdSenseの実験の両群と、全訪問者を含むGA4・PSIの安全指標を別々に扱う。
// サイト設定の変更権限を持たない。管理画面と週次レポートで同じ関数を呼ぶ。
import {
  addDays,
  expectedDates,
  isoWeekOf,
  isoWeekRange,
} from '../periods.mjs';
import { datasetDir, datasetPath } from '../../../../../config/datasets.mjs';

function number(v) {
  if (!['number', 'string'].includes(typeof v) || String(v).trim() === '')
    return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}
const delta = (a, b) => ((b / a - 1) * 100).toFixed(1) + '%';
const median = (ns) => {
  const a = ns.sort((x, y) => x - y);
  return (a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2;
};

// 日曜始まりの確定週だけ採る。daily-cleanの前週分は再計上しない。
export function audience(from, to, csv, json) {
  let sessions = 0,
    engaged = 0,
    views = 0,
    days = 0;
  const dates = expectedDates({ periodStart: from, periodEnd: to });
  for (const week of new Set(dates.map((d) => isoWeekOf(addDays(d, 1))))) {
    const dir = datasetDir('ga4.snapshots') + '/' + week + '/';
    const meta = json(dir + 'summary.json')?.jpFinalized7d;
    const end = addDays(isoWeekRange(week).sunday, -1);
    if (
      meta?.source !== 'ga4' ||
      meta.isFinalized !== true ||
      meta.coverage?.status !== 'complete' ||
      meta.periodStart !== addDays(end, -6) ||
      meta.periodEnd !== end ||
      meta.windowDays !== 7
    )
      continue;
    // 週全体を覆う区間には日別合算と誤差が出るGA4の確定週値を使う。
    if (from <= meta.periodStart && end <= to) {
      const k = meta.kpis;
      const [n, e, v] = [k?.sessions, k?.engagedSessions, k?.pageviews].map(
        number
      );
      if ([n, e, v].every(Number.isSafeInteger) && e <= n) {
        sessions += n;
        engaged += e;
        views += v;
        days += 7;
      }
      continue;
    }
    const rows = csv(dir + 'daily-clean.csv');
    for (const d of dates.filter((d) => d >= meta.periodStart && d <= end)) {
      const hits = rows.filter((r) => r.date === d);
      if (hits.length !== 1) continue;
      const { sessions: s, engagedSessions: e, screenPageViews: v } = hits[0];
      const [n, k, p] = [s, e, v].map(number);
      if (![n, k, p].every(Number.isSafeInteger) || k > n) continue;
      sessions += n;
      engaged += k;
      views += p;
      days++;
    }
  }
  return {
    days,
    total: dates.length,
    ...(sessions && days === dates.length
      ? { pages: views / sessions, rate: engaged / sessions }
      : {}),
  };
}

// 同一のスマホランキングURLの前後を比較。PSIはラボ計測なので悪化は再確認に回す。
function performanceCheck(rows, start, end) {
  const mobile = rows.filter(
    (r) => r.strategy === 'mobile' && r.page_type === 'ranking' && r.url
  );
  const latest = (a, b) =>
    new Map(
      mobile
        .filter((r) => r.date >= a && r.date <= b)
        .sort((x, y) => x.date.localeCompare(y.date))
        .map((r) => [r.url, r])
    );
  const before = latest(addDays(start, -14), addDays(start, -1)),
    after = latest(start, end);
  const pairs = [...before].map(([url, r]) => [r, after.get(url)]);
  if (
    !pairs.length ||
    pairs.some((pair) =>
      pair.some((r) => !r || number(r.cls) === null || !number(r.lcp_ms))
    )
  )
    return { line: 'PSIは同一URLの前後データ待ち。', ok: false };
  const values = (key) =>
    [0, 1].map((i) => median(pairs.map((pair) => Number(pair[i][key]))));
  const [c1, c2] = values('cls'),
    [l1, l2] = values('lcp_ms');
  return {
    line:
      'モバイルのランキング' +
      pairs.length +
      '件の中央値で、CLS ' +
      c1 +
      ' → ' +
      c2 +
      '、LCP ' +
      l1 +
      ' → ' +
      l2 +
      ' ms。',
    ok: c2 <= c1 && l2 <= l1,
  };
}

export function trialReport(ledger, today, csv, json) {
  const t = ledger.trial;
  if (t.status === 'ended')
    return ['終了済み。終了履歴で採否を確認してください。'];
  if (t.status === 'blocked') return ['保留中。開始条件を再確認してください。'];
  if (
    !t.baselineStart ||
    !t.baselineEnd ||
    !t.extensionDecision ||
    number(t.lossLimitPct) === null
  )
    return ['比較条件が未登録です。'];
  const base = audience(t.baselineStart, t.baselineEnd, csv, json);
  const lines = [
    base.pages && base.rate
      ? '国内GA4の基準（' +
        t.baselineStart +
        '〜' +
        t.baselineEnd +
        '）は ' +
        base.pages.toFixed(3) +
        ' PV/セッション、エンゲージメント率 ' +
        (base.rate * 100).toFixed(2) +
        '%。'
      : '国内GA4の基準期間に欠測があります。',
  ];
  const report = (label) => [label, ...lines];
  if (t.status === 'planned')
    return report(
      today >= t.plannedStart
        ? '開始記録待ち。実施中一覧を確認し、重複作成を避けてください。'
        : '未開始。実施中の表示を確認するまで判定しません。'
    );
  if (
    t.status !== 'running' ||
    !t.id ||
    t.start !== t.plannedStart ||
    t.start > today ||
    t.autoApply !== false ||
    t.trafficPct !== 50 ||
    ledger.tests.some((r) => r.id === t.id) ||
    t.decision !== addDays(t.start, 14) ||
    t.extensionDecision !== addDays(t.decision, 7)
  )
    return report(
      '保留。試験ID・期間・対象割合・自動適用を再確認してください。'
    );
  const e = t.evidence;
  if (
    e &&
    (e.id !== t.id ||
      e.start !== t.start ||
      e.through < t.start ||
      e.through >= today)
  )
    return report('保留。別の試験または対象外の期間の結果です。');
  if (e?.safety === 'incident')
    return report('停止を要確認。操作妨害または出典改変が報告されています。');
  const until = e?.through >= t.decision ? t.extensionDecision : t.decision;
  const end = addDays(until, -1);
  const target = audience(t.start, end, csv, json);
  lines.push(
    '国内GA4の確定日数 ' +
      target.days +
      '/' +
      target.total +
      '日（' +
      t.start +
      '〜' +
      end +
      '）。'
  );
  const ux = performanceCheck(
    csv(datasetPath('psi.history')),
    t.start,
    today < end ? today : end
  );
  lines.push(ux.line);
  const ready = !!(
    base.pages &&
    base.rate &&
    target.pages != null &&
    target.rate != null
  );
  if (ready)
    lines.push(
      '国内PV/セッション ' +
        delta(base.pages, target.pages) +
        '、エンゲージメント率 ' +
        delta(base.rate, target.rate) +
        '。両群を含むため補助指標です。'
    );
  if (today < t.decision)
    return report(
      today < t.review
        ? '計測中。'
        : '中間確認。両群の収益と表示上の問題を確認してください。'
    );
  const complete =
    e?.sufficient === true &&
    e.through === end &&
    number(e.originalYen) > 0 &&
    number(e.variantYen) !== null;
  if (!complete)
    return report(
      today >= t.extensionDecision
        ? 'データ不足。元設定の維持を推奨します。'
        : '両群の結果が不足しています。延長期限は' +
            t.extensionDecision +
            'です。'
    );
  const ratio = 1 - t.lossLimitPct / 100;
  lines.push(
    '変更案の推定収益差 ' +
      delta(e.originalYen, e.variantYen) +
      '（同期間のAdSenseテスト）。'
  );
  if (number(e.originalRpm) > 0 && number(e.variantRpm) !== null)
    lines.push('ページRPM差 ' + delta(e.originalRpm, e.variantRpm) + '。');
  if (e.variantYen < e.originalYen * ratio)
    return report('減収が許容幅を超えました。元設定の維持を推奨します。');
  if (!ready || !ux.ok || e.safety !== 'clear' || e.otherChanges !== false)
    return report(
      '保留。欠測、表示速度、操作妨害、同時変更を確認してください。'
    );
  if (target.pages < base.pages * ratio || target.rate < base.rate * ratio)
    return report('閲覧指標の低下が許容幅を超えました。撤去は見送ります。');
  return report('全画面広告の撤去を検討できます。採否はオーナーが判断します。');
}

// 国内PCの収益 = PV × 1PVあたり表示 × 1表示あたり収益。
// 置換順を6通り平均して交互作用を対称に配分する。因果の推定ではない。
export function desktopBreakdown(a, b) {
  if (
    [a, b].some(
      (r) => !number(r?.pv) || !number(r?.imp) || number(r?.yen) === null
    )
  )
    return null;
  const factors = (r) => [Number(r.pv), r.imp / r.pv, r.yen / r.imp];
  const x = factors(a),
    y = factors(b);
  return x.map((v, i) => {
    const j = (i + 1) % 3,
      k = (i + 2) % 3;
    return (
      ((y[i] - v) *
        (2 * x[j] * x[k] + x[j] * y[k] + y[j] * x[k] + 2 * y[j] * y[k])) /
      6
    );
  });
}

function domesticRows(name, week, csv, json) {
  const dir = datasetDir('adsense.snapshots') + '/' + week + '/';
  const job = json(dir + 'manifest.json')?.jobs?.[name];
  const end = addDays(isoWeekRange(week).sunday, -1);
  if (
    job?.status !== 'complete' ||
    job.source !== 'adsense-management-api-v2' ||
    job.currencyCode !== 'JPY' ||
    job.periodStart !== addDays(end, -6) ||
    job.periodEnd !== end ||
    job.periodKind !== 'finalized7d' ||
    job.windowDays !== 7 ||
    job.isFinalized !== true ||
    job.filters?.length !== 1 ||
    job.filters[0] !== 'COUNTRY_CODE==JP'
  )
    return [];
  const rows = csv(dir + name + '.csv');
  return rows.length === job.rowCount
    ? rows.filter((r) => r.PLATFORM_TYPE_CODE === 'Desktop')
    : [];
}

export function desktopReport(ledger, week, csv, json) {
  if (!week) return ['国内PCの週次データ待ちです。'];
  const end = isoWeekRange(week).sunday;
  const weeks = [isoWeekOf(addDays(end, -7)), week];
  const [a, b] = weeks.map((w) => {
    const rows = domesticRows('devices-jp', w, csv, json);
    if (rows.length === 1) {
      const r = rows[0];
      return {
        pv: r.PAGE_VIEWS,
        imp: r.IMPRESSIONS,
        yen: r.ESTIMATED_EARNINGS,
      };
    }
    const last = addDays(isoWeekRange(w).sunday, -1);
    const observed = ledger.desktopJapan?.filter(
      (r) => r.week === w && r.end === last && r.start === addDays(last, -6)
    );
    return observed?.length === 1 ? observed[0] : null;
  });
  const parts = desktopBreakdown(a, b);
  const lines = [
    parts
      ? weeks.join(' → ') +
        ' 国内PCの収益差 ' +
        (b.yen - a.yen).toFixed(1) +
        '円。内訳はPV ' +
        parts[0].toFixed(1) +
        '円、表示回数/PV ' +
        parts[1].toFixed(1) +
        '円、広告単価 ' +
        parts[2].toFixed(1) +
        '円。'
      : '国内PCの連続2週の記録待ちです。',
  ];
  const [prev, current] = weeks.map((w) =>
    domesticRows('units-platforms-jp', w, csv, json)
  );
  const compare = [];
  for (const row of current) {
    const id = row.AD_UNIT_ID;
    const matches = prev.filter((r) => r.AD_UNIT_ID === id);
    if (
      !id ||
      matches.length !== 1 ||
      current.filter((r) => r.AD_UNIT_ID === id).length !== 1
    )
      continue;
    const pair = [matches[0], row];
    if (
      pair.some(
        (r) => number(r.ESTIMATED_EARNINGS) === null || !number(r.IMPRESSIONS)
      )
    )
      continue;
    const diff = row.ESTIMATED_EARNINGS - matches[0].ESTIMATED_EARNINGS;
    compare.push({ id, diff, pair });
  }
  if (!compare.length)
    return [
      ...lines,
      '国内PCの広告枠別比較は同じ枠の2週分がそろうまで保留です。ランキング本文・右上の視認率も同じ期間で確認します。',
    ];
  const units = csv(
    datasetDir('adsense.snapshots') + '/' + week + '/ad-units.csv'
  );
  // 減収上位に入らない週も本文と右上を追う。名称は枠の選定だけに使い、比較は同一ID。
  const focus = new Map([
    ['stats47-ranking-incontent-mobile', 'ランキング本文'],
    ['stats47-ranking-rail-top', 'ランキング右上'],
  ]);
  const drops = compare
    .filter((r) => r.diff < 0)
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 3);
  const tracked = new Map();
  for (const [name, label] of focus) {
    const matches = units.filter((u) => u.display_name === name);
    const item =
      matches.length === 1 && compare.find((r) => r.id === matches[0].unit_id);
    if (item) tracked.set(item, label);
    else lines.push(label + 'は同一枠の国内PCデータ2週分を確認できません。');
  }
  for (const item of new Set([...tracked.keys(), ...drops])) {
    const { id, diff, pair } = item;
    const name =
      tracked.get(item) ??
      units.find((r) => r.unit_id === id)?.display_name ??
      String(id).split(':').at(-1);
    const view = pair.map((r) => number(r.ACTIVE_VIEW_VIEWABILITY));
    const visibility = view.every((v) => v !== null && v <= 1)
      ? '視認率 ' +
        view.map((v) => (v * 100).toFixed(2) + '%').join(' → ') +
        '。'
      : '視認率は比較できません。';
    lines.push(
      name +
        'の収益は ' +
        pair.map((r) => r.ESTIMATED_EARNINGS).join(' → ') +
        '円（前週差 ' +
        diff.toFixed(1) +
        '円）。表示 ' +
        pair.map((r) => r.IMPRESSIONS).join(' → ') +
        '回、千表示単価 ' +
        pair
          .map((r) =>
            ((r.ESTIMATED_EARNINGS * 1000) / r.IMPRESSIONS).toFixed(1)
          )
          .join(' → ') +
        '円。' +
        visibility
    );
  }
  return lines;
}
