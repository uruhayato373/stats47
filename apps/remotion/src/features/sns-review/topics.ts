import { isOkinawaAreaCode } from '@stats47/area/area-code';

export const mapTopics = {
  'young-population-ratio': {
    legend: ['15%以上', '15%未満', '対象外'],
    title: '15歳未満が15%以上の市区町村',
    source: '国勢調査',
    footer: '年齢不詳を除く　特別区は区ごと・政令市は市単位',
    matches: (n: number) => n >= 15,
  },
  'day-time-population-ratio': {
    legend: ['昼が多い', '夜と同じ・夜が多い', '対象外'],
    title: '昼夜間人口比率',
    source: '社会・人口統計体系',
    footer: '通勤・通学を反映　特別区は区ごと・政令市は市単位',
    matches: (n: number) => n > 100,
  },
};
export type MapTopic = keyof typeof mapTopics;

export function mapFacts(
  key: MapTopic,
  values: Record<string, number | null>,
  codes: ReadonlySet<string>
) {
  const matching = [...codes].filter(
    (code) => values[code] != null && mapTopics[key].matches(values[code]!)
  );
  const count = matching.length;
  if (key === 'young-population-ratio') {
    const mishima = values['46303'];
    if (
      mishima == null ||
      !matching.includes('46303') ||
      matching.some((c) => c !== '46303' && values[c]! >= mishima)
    )
      throw Error('三島村の順位を再確認');
    const okinawa = matching.filter(isOkinawaAreaCode).length;
    if (count !== 55 || okinawa !== 23 || codes.size !== 1741)
      throw Error('15歳未満人口の見出しと市区町村数を再確認');
    return {
      count,
      focusValue: okinawa,
      highestShare: mishima,
      detail: `沖縄県に${okinawa}市町村　全国の該当数の${((okinawa / count) * 100).toFixed(1)}%`,
    };
  }
  const chiyoda = values['13101'],
    tobishima = values['23427'];
  if (
    chiyoda == null ||
    chiyoda <= 1300 ||
    tobishima == null ||
    codes.size !== 1740
  )
    throw Error('昼夜間人口の倍率と対象地域を再確認');
  return {
    count,
    focusValue: chiyoda / 100,
    detail: `千代田区 ${(chiyoda / 100).toFixed(2)}倍　愛知県飛島村 ${(tobishima / 100).toFixed(2)}倍`,
  };
}

export const races = {
  'public-bath-count': {
    title: '一般公衆浴場数',
    unit: '所',
    displayUnit: 'か所',
    areas: [
      ['13', '東京'],
      ['27', '大阪'],
      ['01', '北海道'],
    ],
  },
  'number-of-simple-lodging-facilities': {
    title: '簡易宿所営業施設数',
    unit: '施設',
    displayUnit: '施設',
    areas: [
      ['20', '長野'],
      ['47', '沖縄'],
      ['26', '京都'],
    ],
  },
} as const;
export type CountRace = keyof typeof races;

export function validateRace(
  key: CountRace,
  history: { year: number; values: Record<string, number> }[]
) {
  if (history.length !== 6) throw Error('順位動画の６時点を確認');
  const ordered = history.map(({ values }) =>
    Object.entries(values).sort((a, b) => b[1] - a[1])
  );
  const [a, b, c] = races[key].areas.map(([code]) => code);
  if (
    ordered.some(
      ([first, second]) =>
        first[1] === second[1] ||
        [first, second].some(([code]) => ![a, b, c].some((id) => id === code))
    )
  )
    throw Error('首位差と比較地域を再確認');
  if (key === 'public-bath-count') {
    const winners = ordered.map((r) => r[0][0]);
    if (
      history[0].year !== 1996 ||
      history[1].year !== 1997 ||
      ordered[0][0][1] - ordered[0][1][1] !== 1 ||
      winners.join() !== [a, b, b, b, a, a].join()
    )
      throw Error('一般公衆浴場の首位交代を再確認');
  } else if (
    ordered[0][0][0] !== a ||
    ordered[1][0][0] !== b ||
    ordered[3][0][0] !== a ||
    history[3].year !== 2020 ||
    ordered[2]
      .slice(0, 3)
      .map((r) => r[0])
      .join() !== [b, c, a].join() ||
    history[2].year !== 2019 ||
    ordered[2][0][1] - ordered[2][2][1] !== 70 ||
    ordered.at(-1)?.[0][0] !== a
  )
    throw Error('簡易宿所の順位と施設差を再確認');
}
