// 施策の表の約束。並べ替えは「PV +10% で週に何円」の大きい順で、待ちのカードがある施策は下に回し理由を出す。
// 横断の施策 (SEO・家計調査) は並べ替えに入れない。LLM を通さず同じ記録からは同じ表になる。
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  LEVERS,
  cardState,
  computeGrowthLevers,
  renderGrowthLevers,
} from '../growth-levers.mjs';

import {
  PAGE_SURFACES,
  PAGE_SURFACE_PARENT,
  PAGE_SURFACE_VERSION,
  PAGE_TYPES,
} from '../page-type.mjs';
const row = (week, page_type, page_views, revenue_yen) => ({
  week,
  page_type,
  page_views,
  revenue_yen,
});
const sample = [
  ...['2026-W44', '2026-W45', '2026-W46'].flatMap((w) => [
    row(w, 'ranking-detail', 6000, 300),
    row(w, 'blog-detail', 3600, 180),
    row(w, 'theme-detail', 2000, 40),
    row(w, 'other', 4000, 100),
    row(w, 'area-detail', 1500, 30),
  ]),
  row('2026-W47', 'ranking-detail', 6000, 360),
  row('2026-W47', 'blog-detail', 2400, 200),
  row('2026-W47', 'theme-detail', 1400, 38),
  row('2026-W47', 'other', 4000, 140),
  row('2026-W47', 'area-detail', 1200, 34),
];

const weeks = [...new Set(sample.map((r) => r.week))];
const rows = weeks.flatMap((w) =>
  PAGE_TYPES.map(
    (t) =>
      sample.find((r) => r.week === w && r.page_type === t) ?? row(w, t, 0, 0)
  )
);
const surfaces = weeks.flatMap((w) =>
  PAGE_SURFACES.map((surface) => {
    const t = PAGE_SURFACE_PARENT[surface];
    const parent = rows.find((r) => r.week === w && r.page_type === t);
    const first =
      t === 'other'
        ? 'muni-ranking-pref'
        : PAGE_SURFACES.find((s) => PAGE_SURFACE_PARENT[s] === t);
    return {
      ...(surface === first ? parent : row(w, t, 0, 0)),
      surface,
      version: PAGE_SURFACE_VERSION,
    };
  })
);
const cards = LEVERS.flatMap((l) => l.cards.map((id) => ({ id })));
test('直近の週を前の 3 週の平均と比べ、PV +10% の収益の目安の大きい順に並べる', () => {
  const r = computeGrowthLevers({ rows, surfaces, cards });
  assert.equal(r.week, '2026-W47');
  assert.deepEqual(r.comparedWith, ['2026-W44', '2026-W45', '2026-W46']);
  assert.deepEqual(
    r.levers.map((l) => l.id),
    ['ranking', 'blog', 'municipality', 'theme', 'area']
  );
  const blog = r.levers.find((l) => l.id === 'blog');
  assert.equal(blog.pvChange, -33.3, '3,600 → 2,400');
  assert.equal(blog.rpm, 83.3);
  assert.equal(blog.upliftPer10pctPv, 20);
});

test('待ちのカードがある施策は、目安が大きくても下に回し、理由と期日を出す', () => {
  const rankingCard = LEVERS.find((l) => l.id === 'ranking').cards[0];
  const waiting = [
    ...cards,
    { id: rankingCard, waits: ['観測'], due: '2026-12-12' },
  ];
  const r = computeGrowthLevers({ rows, surfaces, cards: waiting });
  assert.equal(r.levers.at(-1).id, 'ranking');
  assert.equal(r.levers.at(-1).blocked, '待ち: 観測 (期日 2026-12-12)');
  assert.match(renderGrowthLevers(r), /\| 待ち \| ランキングの追加 /);
});

test('横断の施策は並べ替えに入れず、カードの状態だけを出す。記録に無い週は止める', () => {
  const r = computeGrowthLevers({ rows, surfaces, cards: [] });
  assert.deepEqual(
    r.cross.map((c) => c.id),
    ['seo', 'kakei']
  );
  assert.equal(r.cross[0].cardStates[0].state, 'missing');
  assert.throws(
    () => computeGrowthLevers({ rows, surfaces, week: '2026-W40' }),
    /2026-W40/
  );
});

test('カードの状態は、待ち・オーナー作業・先に直す不具合・着手できるを見分ける', () => {
  assert.equal(cardState({ id: 'A', waits: ['承認'] }, 'A').state, 'waiting');
  assert.equal(
    cardState({ id: 'A', waits: [], executor: 'ユーザー' }, 'A').state,
    'owner'
  );
  assert.equal(
    cardState({ id: 'A', waits: [], tier: 'high', kind: '不具合' }, 'A').state,
    'fix-first'
  );
  assert.equal(cardState({ id: 'A', waits: [] }, 'A').state, 'ready');
});

test('市区町村は全国・県別だけ。調査・GISと都道府県以外の地域を混ぜない', () => {
  const parts = structuredClone(surfaces);
  const part = (key) =>
    parts.find((r) => r.surface === key && r.week === '2026-W47');
  Object.assign(part('muni-ranking-pref'), {
    page_views: 2000,
    revenue_yen: 70,
  });
  Object.assign(part('muni-ranking-national'), {
    page_views: 1000,
    revenue_yen: 40,
  });
  Object.assign(part('survey'), { page_views: 1000, revenue_yen: 30 });
  Object.assign(part('area-city'), { page_views: 400, revenue_yen: 30 });
  Object.assign(part('area-pref'), { page_views: 800, revenue_yen: 4 });
  const r = computeGrowthLevers({ rows, surfaces: parts, cards });
  const muni = r.levers.find((l) => l.id === 'municipality');
  assert.deepEqual(
    [muni.pageViews, muni.revenueYen, muni.pvChange],
    [3000, 110, -25]
  );
  assert.equal(r.levers.find((l) => l.id === 'area').revenueYen, 4);
  assert.equal(r.site.revenueYen, 772);
});
test('片方の更新・未取得・重複・版ずれ・空欄・不一致のときは優先順位を作らない', () => {
  for (const patch of [
    { page_views: '' },
    { version: 99 },
    { revenue_yen: 123456 },
    { page_type: 'unknown' },
  ])
    assert.throws(() =>
      computeGrowthLevers({
        rows,
        surfaces: [{ ...surfaces[0], ...patch }, ...surfaces.slice(1)],
      })
    );
  for (const parts of [
    surfaces.slice(1),
    [...surfaces, surfaces[1]],
    surfaces.filter((r) => r.week !== '2026-W47'),
  ])
    assert.throws(() => computeGrowthLevers({ rows, surfaces: parts }));
});
