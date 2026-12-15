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

test('描画後の字幕の重なりと枠外を検出し、非表示の答えは判定から外す', async () => {
  const { labelDefects } = await import('../../features/sns-review/legibility');
  const box = (left: number, top: number, width: number, height: number) => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
  });
  const label = (
    textContent: string,
    left: number,
    top: number,
    opacity = 1
  ) => ({
    textContent,
    getBoundingClientRect: () => box(left, top, 60, 40),
    getAttribute: () => null,
    parentElement: { getAttribute: () => String(opacity), parentElement: null },
  });
  const check = (...other: ReturnType<typeof label>[]) =>
    labelDefects({
      getBoundingClientRect: () => box(0, 0, 320, 400),
      querySelectorAll: () => [label('東京', 25, 30), ...other],
    } as unknown as SVGSVGElement);
  expect(check(label('大阪', 26, 39))).toEqual(['文字の重なり 大阪 / 東京']);
  expect(check(label('佐賀', 270, 180))).toEqual(['枠外 佐賀']);
  expect(check(label('大阪', 25, 78), label('ヒント', 25, 28, 0))).toEqual([]);
});

test('順位入れ替え時は数字を隠し、同じ高さに2つの地名を重ねない', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { History } = await import('../../features/sns-review/History');
  const history = [1975, 1985, 1995, 2005, 2015, 2023].map((year, i) => ({
    year,
    values: { '13': i === 0 ? 69.3 : 72, '27': i === 0 ? 68 : 81, '41': 38.6 },
  }));
  const data = {
    series: 'race',
    design: 'bars',
    history,
    question: '',
    year: 2023,
    paths: [],
    values: [],
    count: 0,
    total: 0,
  };
  const frame = (t: number) =>
    renderToStaticMarkup(createElement(History, { data, t }));
  const moving = frame(1.32);
  for (const city of ['東京', '大阪']) {
    expect(moving).toContain('opacity="0">' + city);
    expect(frame(1.65)).toContain('opacity="1">' + city);
  }
  expect(moving).toContain('opacity="1">佐賀');
  expect(moving.match(/opacity="0">[0-9.]*%/g)).toHaveLength(3);
  expect(frame(1.65)).toContain('opacity="1">81.0%');
});

test('市区町村の着色は15%ちょうどを含み、昼夜同数を除外する', async () => {
  const { mapTopics } = await import('../../features/sns-review/topics');
  const child = mapTopics['young-population-ratio'].matches;
  const day = mapTopics['day-time-population-ratio'].matches;
  expect([14.999, 15, 15.01].map(child)).toEqual([false, true, true]);
  expect([99.9, 100, 100.1].map(day)).toEqual([false, false, true]);
});
test('見出しの根拠を確かめ、冒頭の比較後は同じ観測年から同じ見出しを作る', async () => {
  const { validateRace } = await import('../../features/sns-review/topics');
  const { raceCaption } = await import('../../features/sns-review/History');
  const history = [1996, 1997, 2007, 2017, 2018, 2023].map((year, i) => ({
    year,
    values: { '13': 10, '27': i > 0 && i < 4 ? 12 : 9, '01': 5 },
  }));
  const base = {
    countRace: 'public-bath-count' as const,
    series: 'race',
    question: '首位は？',
    year: 2023,
    paths: [],
    values: [],
    count: 0,
    total: 0,
    history,
  };
  const caption = (headline: string, t: number) =>
    raceCaption({ ...base, headline }, t);
  expect(() => validateRace(base.countRace, history)).not.toThrow();
  expect(caption('Ａ', 0)).toBe('Ａ');
  expect(caption('Ｂ', 1.55)).toBe('Ｂ');
  expect(caption('Ａ', 2.3)).toBe('大阪が東京を逆転');
  expect(caption('Ａ', 7.1)).toBe('東京が大阪を逆転');
  expect(caption('Ａ', 9.5)).toBe('2023年度は東京が１位');
  for (let n = 39; n < 240; n++)
    expect(caption('Ａ', n / 24)).toBe(caption('Ｂ', n / 24));
  history[0].values['13'] = 11;
  expect(() => validateRace(base.countRace, history)).toThrow(/首位交代/);
});

test('改善版では３位の長野と首位の70施設差を表示し、翌年の復帰を先に明かさない', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { History, raceCaption } =
    await import('../../features/sns-review/History');
  const { validateRace } = await import('../../features/sns-review/topics');
  const history = [2017, 2018, 2019, 2020, 2021, 2023].map((year, i) => ({
    year,
    values: {
      '20': i === 2 ? 3852 : 4000,
      '47': i === 1 ? 4200 : 3922,
      '26': 3878,
    },
  }));
  const data = {
    series: 'race',
    countRace: 'number-of-simple-lodging-facilities' as const,
    history,
    question: '長野の順位',
    headline: '首位に戻る？',
    revised: true,
    year: 2023,
    paths: [],
    values: [],
    count: 0,
    total: 0,
  };
  validateRace(data.countRace, history);
  expect(raceCaption(data, 1.7)).toBe(data.headline);
  expect(raceCaption(data, 4)).toContain('長野３位');
  expect(raceCaption(data, 6)).toContain('首位に復帰');
  const frame = (revised: boolean) =>
    renderToStaticMarkup(
      createElement(History, { data: { ...data, revised }, t: 4 })
    );
  expect(frame(true)).toContain('70施設差');
  for (let n = 0; n < 240; n++) {
    const html = renderToStaticMarkup(
      createElement(History, { data, t: n / 24 })
    );
    expect(html).not.toContain('opacity="0"');
    for (const name of ['長野', '京都', '沖縄']) expect(html).toContain(name);
  }
  const five = renderToStaticMarkup(createElement(History, { data, t: 5 }));
  expect(five).toContain('70施設差');
  expect(five).toContain('2019年度');
  expect(frame(false)).toContain('44施設差');
  expect(frame(true).match(/？/g)).toHaveLength(3);
  history[3].values['20'] = 3900;
  expect(() => validateRace(data.countRace, history)).toThrow(/順位/);
});

test('改善版は５５市町村のうち沖縄の２３を数え、千代田区の値を百分率から倍率に直す', async () => {
  const { mapFacts } = await import('../../features/sns-review/topics');
  const codes = new Set(
    Array.from({ length: 1741 }, (_, i) =>
      String(i === 23 ? 46303 : i < 23 ? 47201 + i : 13101 + i)
    )
  );
  const values = Object.fromEntries(
    [...codes].map((c, i) => [c, i < 55 ? 15 : 12])
  );
  expect(() => mapFacts('young-population-ratio', values, codes)).toThrow(
    /三島村/
  );
  values['46303'] = 24.65;
  expect(mapFacts('young-population-ratio', values, codes)).toMatchObject({
    focusValue: 23,
    count: 55,
  });
  codes.delete('47201');
  expect(
    mapFacts(
      'day-time-population-ratio',
      { '13101': 1355.4, '23427': 283 },
      codes
    ).focusValue
  ).toBeCloseTo(13.554);
});
