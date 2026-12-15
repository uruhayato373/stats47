import { test, expect } from 'vitest';
import { growth, observations, digest } from '../../features/sns-review/inputs';

const row = {
  areaCode: '08220',
  areaName: 'つくば市',
  yearCode: '2025',
  unit: '％',
  value: 1,
};
const data = {
  metricKey: 'population',
  entityKind: 'city',
  rows: [row, { ...row, areaCode: '12220', value: 0 }],
};
const read = (payload: typeof data) =>
  observations(payload, 'population', 2025, true, '％');
test('横ばいと欠測を増加に含めない', () => {
  expect([0, -1, null, undefined, 0.0001].map(growth)).toEqual([
    'other',
    'other',
    'missing',
    'missing',
    'up',
  ]);
});
test('別年、単位違い、重複、地域違いで描画しない', () => {
  for (const payload of [
    { ...data, rows: [{ ...row, yearCode: '2024' }] },
    { ...data, rows: [{ ...row, unit: '円' }] },
    { ...data, rows: [row, row] },
    { ...data, entityKind: 'prefecture' },
  ])
    expect(() => read(payload)).toThrow();
  expect(() =>
    observations(
      {
        ...data,
        entityKind: 'prefecture',
        rows: [{ ...row, areaCode: '01000' }],
      },
      'population',
      2025,
      false,
      '％'
    )
  ).toThrow(/47地域/);
});
test('並び替えで版を変えず、値の変更で変える', () => {
  expect(digest(read(data))).toBe(
    digest(read({ ...data, rows: [...data.rows].reverse() }))
  );
  expect(digest(read(data))).not.toBe(
    digest(read({ ...data, rows: [{ ...row, value: 2 }, data.rows[1]] }))
  );
});

test('順位は全国基準の同率同順位。6時点の最後は動画末尾まで維持する', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { History } = await import('../../features/sns-review/History');
  const history = [1975, 1985, 1995, 2005, 2015, 2023].map((year, i) => ({
    year,
    values: { '13': 60, '27': 80, '41': i === 5 ? 96 : 60, '01': 65 },
  }));
  const data = {
    series: 'race',
    design: 'bars',
    year: 2023,
    history,
    question: '',
    values: [],
    count: 0,
    total: 0,
    paths: [],
  };
  const frame = (t: number) =>
    [
      ...renderToStaticMarkup(createElement(History, { data, t })).matchAll(
        />([^<]+)/g
      ),
    ]
      .map(([, text]) => text)
      .join('');
  expect(frame(0)).toContain('1975年度');
  expect(frame(0)).toContain('東京3位');
  expect(frame(0)).toContain('佐賀3位');
  expect(frame(8)).toContain('佐賀1位');
  expect(frame(9.95)).toBe(frame(8));
  data.series = 'timeline';
  data.design = 'shape';
  expect(frame(0)).toContain('1 ／ 47');
  expect(frame(8)).toContain('2 ／ 47');
});
