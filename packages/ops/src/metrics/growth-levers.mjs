/**
 * GA4 で計測した掲載面別の記録から、今週どの施策 (レバー) に張るかの表を作る (純関数)。
 *
 * 入力は週次の CI が書く `data/adsense/history-page-surfaces.csv` (週 × ページ種別の PV・収益・1,000 PV あたり収益) と、
 * TODO の台帳のカード。LLM は使わない。Claude はこの表を読んで張る施策を選ぶだけにする (スキル growth-levers。
 * 施策ごとの担当スキルのパスはスキル側の表が持つ)。
 *
 * - 施策ごとに、対象のページ種別の直近の週と、その前の 3 週の平均を比べる (PV・収益・1,000 PV あたり収益)
 * - 「PV が 10% 増えたら週に何円増えるか」(= 直近の週の収益 × 0.1) で並べる。同じ 1,000 PV あたり収益が続く前提の目安で、予測ではない
 * - 施策に結んだカードが待ち (`[待ち:X]`) なら、その施策は「待ち」として下に回し、理由と期日を出す
 * - SEO と家計調査は特定のページ種別に結べない横断の施策なので、並べ替えの外に置く
 */

import {
  PAGE_TYPES,
  PAGE_SURFACES,
  PAGE_SURFACE_VERSION,
  PAGE_SURFACE_PARENT,
} from './page-type.mjs';
import { addDays, isoWeekOf, isoWeekRange } from './periods.mjs';

/** @typedef {{week:string, page_type:string, page_views:string|number, revenue_yen:string|number}} PageTypeRow */
/** @typedef {{id:string, title?:string, tier?:string|null, kind?:string|null, executor?:string|null, waits?:string[], due?:string|null}} Card */

export const LEVERS = [
  {
    id: 'ranking',
    label: 'ランキングの追加',
    surfaces: ['pref-ranking'],
    agent: 'ranking-expander',
    cards: ['RANKING-PREF-LEVEL-GAP-01'],
  },
  {
    id: 'blog',
    label: 'ブログ記事',
    surfaces: ['blog'],
    agent: 'article-writer',
    // 新規記事の本数は週次計画 (.claude/todo/weekly.md) の Must が持ち、結ぶカードは無い (BLOG-MUNI-SERIES-01 は 2026-12 に完了)
    cards: [],
  },
  {
    id: 'municipality',
    label: '市区町村',
    surfaces: ['muni-ranking-pref', 'muni-ranking-national'],
    agent: 'ranking-content-author',
    cards: ['MUNI-PREF-RANKING-WAVES-01'],
  },
  {
    id: 'theme',
    label: 'テーマページの説明',
    surfaces: PAGE_SURFACES.filter(
      (s) => PAGE_SURFACE_PARENT[s] === 'theme-detail'
    ),
    agent: 'theme-designer',
    cards: ['THEME-SEO-UNIFY-01'],
  },
  {
    id: 'area',
    label: '都道府県のページ',
    surfaces: ['area-pref'],
    agent: 'area-curator',
    cards: [],
  },
];

/** 特定のページ種別に結べない横断の施策 (並べ替えの外) */
export const CROSS_LEVERS = [
  {
    id: 'seo',
    label: 'SEO 改善',
    agent: 'gsc-analyst',
    cards: ['CONTENT-FOLLOWUP-01'],
  },
  {
    id: 'kakei',
    label: '家計調査',
    agent: 'article-writer',
    cards: ['KAKEI-PRODUCTION-REMAINS-01'],
  },
];

// 取得側は 0 の掲載面も書く。欠行を 0 で埋めると優先順位が変わる。
function validateWeek(rows, types, week) {
  const check = (records, keys, field) => {
    const seen = new Set();
    for (const row of records) {
      const key = row[field];
      if (!keys.includes(key) || seen.has(key))
        throw Error(week + ' 分類不明・重複 ' + key);
      seen.add(key);
      for (const metric of ['page_views', 'revenue_yen']) {
        const n = Number(row[metric]);
        if (
          row[metric] == null ||
          !String(row[metric]).trim() ||
          !Number.isFinite(n) ||
          n < 0 ||
          (metric === 'page_views' && !Number.isSafeInteger(n))
        )
          throw Error(week + ' 無効な数値 ' + key + '/' + metric);
      }
    }
    if (seen.size !== keys.length)
      throw Error(
        week + ' 未取得 ' + keys.filter((k) => !seen.has(k)).join(', ')
      );
  };
  check(rows, PAGE_SURFACES, 'surface');
  check(types, PAGE_TYPES, 'page_type');
  for (const r of rows) {
    if (
      Number(r.version) !== PAGE_SURFACE_VERSION ||
      PAGE_SURFACE_PARENT[r.surface] !== r.page_type
    )
      throw Error(week + ' 分類版・親不一致 ' + r.surface);
  }
  for (const t of types) {
    const children = rows.filter((r) => r.page_type === t.page_type);
    const pv = children.reduce((n, r) => n + Number(r.page_views), 0);
    const cents = children.reduce(
      (n, r) => n + Math.round(Number(r.revenue_yen) * 100),
      0
    );
    // 各行と親を別に小数第2位で丸めた差だけ許す。
    if (
      pv !== Number(t.page_views) ||
      Math.abs(cents - Math.round(Number(t.revenue_yen) * 100)) >
        Math.floor(children.length / 2)
    )
      throw Error(week + ' 親合計不一致 ' + t.page_type);
  }
}

/** カードの状態の 1 行。無い・待ち・オーナー作業を見分ける */
export function cardState(card, id) {
  if (!card) return { id, state: 'missing', note: '台帳にカードが無い' };
  const waits = card.waits ?? [];
  if (waits.length)
    return {
      id,
      state: 'waiting',
      note: `待ち: ${waits.join('・')}${card.due ? ` (期日 ${card.due})` : ''}`,
    };
  if (card.executor === 'ユーザー')
    return { id, state: 'owner', note: 'オーナーの作業が要る' };
  if (card.tier === 'high' && card.kind === '不具合')
    return { id, state: 'fix-first', note: '先に直す不具合 (🔴)' };
  return { id, state: 'ready', note: '着手できる' };
}

/** 集計元の2表のうち新しい週を採用し、片側だけの更新を検知する。 */
export function validateHistoryWindow({ rows, surfaces }, week = undefined) {
  const weeks = [...new Set([...rows, ...surfaces].map((r) => r.week))].sort();
  const target = week ?? weeks.at(-1);
  if (!target || !weeks.includes(target))
    throw Error('記録に ' + (target ?? '週') + ' が無い');
  const start = isoWeekRange(target).monday;
  const prevWeeks = [3, 2, 1]
    .map((n) => isoWeekOf(addDays(start, -7 * n)))
    .filter((w) => w >= weeks[0]);
  for (const w of [...prevWeeks, target])
    validateWeek(
      surfaces.filter((r) => r.week === w),
      rows.filter((r) => r.week === w),
      w
    );
  return { target, prevWeeks };
}

export function computeGrowthLevers({ rows, surfaces, cards = [], week }) {
  const {target,prevWeeks} = validateHistoryWindow({rows,surfaces},week);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const window = (keys) => {
    const sum = (w, field) =>
      surfaces
        .filter((r) => r.week === w && keys.includes(r.surface))
        .reduce((s, r) => s + Number(r[field]), 0);
    const pv = sum(target, 'page_views');
    const revenue = sum(target, 'revenue_yen');
    const change = (field, current) => {
      if (prevWeeks.length !== 3) return null;
      const mean = prevWeeks.reduce((s, w) => s + sum(w, field), 0) / 3;
      return mean > 0 ? Math.round((current / mean - 1) * 1000) / 10 : null;
    };
    return {
      pageViews: pv,
      revenueYen: Math.round(revenue * 100) / 100,
      rpm: pv ? Math.round((revenue / pv) * 10000) / 10 : null,
      pvChange: change('page_views', pv),
      revenueChange: change('revenue_yen', revenue),
      upliftPer10pctPv: pv ? Math.round(revenue * 0.1) : null,
    };
  };
  const site = window(PAGE_SURFACES);
  const levers = LEVERS.map((l) => {
    const cardStates = l.cards.map((id) => cardState(byId.get(id), id));
    const hold = cardStates.find((c) =>
      ['waiting', 'owner', 'missing'].includes(c.state)
    );
    const values = window(l.surfaces);
    const blocked = hold?.note ?? (!values.pageViews ? 'PVなし' : null);
    const action =
      values.pvChange != null && values.pvChange <= -20
        ? '流入減を調査'
        : blocked
          ? '保留'
          : cardStates.some((c) => c.state === 'fix-first')
            ? '不具合を修正'
            : cardStates.length
              ? '原票を確認'
              : '週次計画で検討';
    return {
      ...l,
      ...values,
      revenueShare: site.revenueYen
        ? Math.round((values.revenueYen / site.revenueYen) * 1000) / 10
        : null,
      cardStates,
      blocked,
      action,
    };
  }).sort(
    (a, b) =>
      Number(Boolean(a.blocked)) - Number(Boolean(b.blocked)) ||
      b.revenueYen - a.revenueYen
  );
  const cross = CROSS_LEVERS.map((l) => ({
    ...l,
    cardStates: l.cards.map((id) => cardState(byId.get(id), id)),
  }));
  return { week: target, comparedWith: prevWeeks, site, levers, cross };
}

const yen = (v) => `¥${Math.round(v).toLocaleString('ja-JP')}`;
const pct = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v}%`);

/** 表 (Markdown)。スキルと週次の計画が読む */
export function renderGrowthLevers(result) {
  const lines = [
    `## 施策の表 ${result.week} (比べた週: ${result.comparedWith.length === 3 ? result.comparedWith.join('・') + ' の平均' : '3週未満のため比較なし'})`,
    '',
    `GA4 全世界・掲載面合計: PV ${result.site.pageViews.toLocaleString('ja-JP')} (${pct(result.site.pvChange)})・収益 ${yen(result.site.revenueYen)} (${pct(result.site.revenueChange)})・1,000 PV あたり ${result.site.rpm == null ? '—' : yen(result.site.rpm)}`,
    '',
    '| 順 | 施策 | PV | PV の増減 | 1,000 PV あたり | 収益 | 収益の割合 | PV +10% で | 確認事項 | カード | 担当 |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
    ...result.levers.map(
      (l, i) =>
        `| ${l.blocked ? '待ち' : i + 1} | ${l.label} | ${l.pageViews.toLocaleString('ja-JP')} | ${pct(l.pvChange)} | ${l.rpm == null ? '—' : yen(l.rpm)} | ${yen(l.revenueYen)} | ${l.revenueShare ?? '—'}% | ${l.upliftPer10pctPv == null ? '—' : '+' + yen(l.upliftPer10pctPv) + '/週'} | ${l.action} | ${l.cardStates.map((c) => `${c.id}: ${c.note}`).join('<br>') || '—'} | ${l.agent} |`
    ),
    '',
    '横断の施策 (特定のページ種別に結べないので並べ替えの外):',
    '',
    ...result.cross.map(
      (l) =>
        `- ${l.label} (${l.agent}): ${l.cardStates.map((c) => `${c.id}: ${c.note}`).join(' / ')}`
    ),
    '',
    '> 「PV +10% で」は、直近の週の 1,000 PV あたり収益が続くとした目安で、予測ではない。',
  ];
  return lines.join('\n');
}
