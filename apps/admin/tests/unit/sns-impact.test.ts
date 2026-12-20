import { expect, it } from 'vitest';
import {
  compare,
  shortlist,
  type ImpactRow,
  type WindowResult,
} from '../../lib/sns-impact';

const w: WindowResult = {
  days: 7,
  periodStart: '2026-12-20',
  periodEnd: '2026-12-26',
  due: '2026-12-28',
  state: '取得済み',
  adsFailed: false,
  ads: { impressions: 10, yen: 0.02 },
  traffic: { sessions: 4, engaged: 3, views: 10 },
};
const row: ImpactRow = {
  id: 1197,
  scope: 'x',
  time: '2026-12-20T03:15:00Z',
  title: '昼夜間人口',
  caption: '地図',
  status: '公開確認済み',
  landing: '/ranking/a',
  url: 'https://x.com/example/status/1',
  social: {
    at: '2026-12-27T08:00:00Z',
    exposure: 200,
    shares: 3,
    likes: 0,
    comments: null,
    saves: null,
  },
  windows: [w],
  next: {
    question: '隣の市は？',
    href: '/ranking/b',
    clicks: 2,
    impressions: 3,
  },
};
function sample(
  post: Partial<ImpactRow> = {},
  window: Partial<WindowResult> = {}
) {
  return compare(
    { ...row, ...post, windows: [{ ...w, ...window }] },
    window.days ?? 7
  );
}
it('円未満の収益を丸めずにPVで割り、ゼロと欠測を区別する', () => {
  expect(sample()).toMatchObject({
    rpm: 2,
    shares: 1.5,
    action: '関連題材を試す',
  });
  expect(sample({}, { ads: null })).toMatchObject({
    yen: null,
    rpm: null,
    action: '広告行を確認',
  });
  expect(sample({}, { ads: null, adsFailed: true }).action).toBe(
    '広告集計を確認'
  );
  expect(sample({}, { ads: { impressions: 5, yen: 0 } })).toMatchObject({
    yen: 0,
    rpm: 0,
    action: '観測を継続',
  });
  expect(sample({}, { traffic: null })).toMatchObject({
    sessions: null,
    rpm: null,
    action: '流入を確認',
  });
  expect(sample({ social: null }).shares).toBeNull();
});
it('明示ゼロのときだけ導線・着地先ごとに改善策を分ける', () => {
  const zero = { traffic: { sessions: 0, engaged: 0, views: 0 }, ads: null };
  expect(sample({}, zero).action).toBe('誘導文を改善');
  expect(sample({ scope: 'food' }, zero).action).toBe('プロフィールを改善');
  expect(
    sample({}, { traffic: { sessions: 1, engaged: 0, views: 1 } }).action
  ).toBe('着地先を改善');
});
it('公開・反応の未確認、初週の関与3件未満、28日参考、広告表示なし、候補なしは選ばない', () => {
  expect(
    shortlist([
      sample({ url: null }),
      sample({ social: null }),
      sample({ next: null }),
      sample({}, { traffic: { sessions: 5, engaged: 2, views: 5 } }),
      sample({}, { days: 28 }),
      sample({}, { ads: { yen: 1, impressions: 0 } }),
    ])
  ).toEqual([]);
});
it('導線を混ぜず、収益・関与・同点なら次の題材の検索実績の順で最大1件ずつ選ぶ', () => {
  const rows = [
    sample(),
    sample({ id: 1199 }, { ads: { impressions: 1, yen: 0.03 } }),
    sample({ id: 1198, scope: 'profile' }),
    sample(
      { id: 1200, scope: 'profile' },
      { traffic: { sessions: 5, engaged: 4, views: 8 } }
    ),
    sample({ id: 1213, scope: 'food' }),
    sample({ id: 1214, scope: 'food', next: { ...row.next!, clicks: 3 } }),
  ];
  expect(shortlist(rows).map((t) => t.row.id)).toEqual([1199, 1200, 1214]);
});
