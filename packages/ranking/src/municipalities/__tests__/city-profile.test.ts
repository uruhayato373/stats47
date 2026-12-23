import { describe, expect, it } from 'vitest';

import { parseCityProfileSnapshot } from '../../repositories/schemas/city-profile.schema';
import { CITY_INDUSTRY_METRICS, CITY_INDUSTRY_TOTAL_METRIC_KEY, CITY_POPULATION_PROJECTION_METRICS } from '../../types/city-profile';
import { buildCityIndustryLeaders, buildCityProfiles, cityIndustryLead, cityPopulationLead } from '../build-city-profile';

import type { CityPopulationHistoryRow } from '../build-city-databooks';

const MANUFACTURING = 'manufacturing-private-employees';
const LODGING = 'accommodation-food-services-private-employees';
const RETAIL = 'wholesale-retail-private-employees';

/** 23211 は製造業、10426 は宿泊業に偏る 2 市町村だけの全国。07546 は推計が無い町。 */
const employees: Record<string, Record<string, number>> = {
  [MANUFACTURING]: { '23211': 600, '10426': 0, '07546': 10 },
  [LODGING]: { '23211': 100, '10426': 80, '07546': 10 },
  [RETAIL]: { '23211': 300, '10426': 20, '07546': 20 },
};
const areaCodes = ['23211', '10426', '07546'];

function rows(values: Record<string, number>, yearCode: string): CityPopulationHistoryRow[] {
  return Object.entries(values).map(([areaCode, value]) => ({ areaCode, yearCode, value }));
}

function observations(): Map<string, readonly CityPopulationHistoryRow[]> {
  const zero = { '23211': 0, '10426': 0, '07546': 0 };
  return new Map([
    ['total-population', [...rows({ '23211': 900, '10426': 300, '07546': 50 }, '2020'), ...rows({ '23211': 1000, '10426': 200, '07546': 60 }, '2025')]],
    [CITY_INDUSTRY_TOTAL_METRIC_KEY, rows({ '23211': 1000, '10426': 100, '07546': 40 }, '2021')],
    ...CITY_INDUSTRY_METRICS.map((metric) => [metric.rankingKey, rows(employees[metric.rankingKey] ?? zero, '2021')] as const),
    ...CITY_POPULATION_PROJECTION_METRICS.map(
      ({ year, rankingKey }) =>
        [rankingKey, [...rows({ '23211': 1, '10426': 1 }, '2017'), ...rows({ '23211': 1000 - (year - 2025) * 4, '10426': 200 }, '2023')]] as const
    ),
  ]);
}

const build = (source = observations()) => buildCityProfiles({ areaCodes, populationMetricKey: 'total-population', observations: source });

describe('buildCityProfiles', () => {
  it('全国の割合は渡した全市区町村の合計から計算し、産業は従業者の多い順に並べる', () => {
    const industry = build().get('23211')!.industry!;
    expect(industry.industries[0]).toMatchObject({ name: '製造業', employees: 600, sharePercent: 60 });
    // 製造業の全国 = (600 + 0 + 10) / (1000 + 100 + 40)
    expect(industry.industries[0]!.nationalSharePercent).toBeCloseTo((610 / 1140) * 100);
  });

  it('産業の内訳の和が総数と違うときは止める (割合の分母が崩れたまま公開しない)', () => {
    const source = observations();
    source.set(MANUFACTURING, rows({ '23211': 601, '10426': 0, '07546': 10 }, '2021'));
    expect(() => build(source)).toThrow(/do not add up: 23211/);
  });

  it('産業のどれかに値が無い市区町村は産業の節を作らない', () => {
    const source = observations();
    source.set(MANUFACTURING, rows({ '23211': 600, '07546': 10 }, '2021'));
    expect(build(source).get('10426')!.industry).toBeNull();
  });

  it('推計は最新の版だけを使い、推計の無い市区町村は人口の節を作らない', () => {
    const profiles = build();
    expect(profiles.get('23211')!.population).toMatchObject({ projectionYearCode: '2023' });
    expect(profiles.get('23211')!.population!.projected.slice(-1)).toEqual([{ year: 2050, value: 900 }]);
    expect(profiles.get('07546')!.population).toBeNull();
  });

  it('推計の公表年が年ごとに違うときは止める (版の違う推計を 1 本の線にしない)', () => {
    const source = observations();
    source.set('projected-population-2050-city', rows({ '23211': 900, '10426': 200 }, '2017'));
    expect(() => build(source)).toThrow(/mix editions/);
  });

  it('作った値は配信の schema を通り、知らない欄が足されても読める', () => {
    const profile = JSON.parse(JSON.stringify(build().get('23211')!));
    expect(parseCityProfileSnapshot({ ...profile, later: 1 })).toEqual(profile);
  });
});

describe('buildCityIndustryLeaders', () => {
  it('従業者が下限に満たない市区町村を順位に入れない (1 事業所で割合が動く町が上位を占めない)', () => {
    const entities = [
      { code: '23211', name: '愛知県 豊田市', prefectureCode: '23000' },
      { code: '10426', name: '群馬県 草津町', prefectureCode: '10000' },
      { code: '07546', name: '福島県 双葉町', prefectureCode: '07000' },
    ];
    const leaders = buildCityIndustryLeaders(entities, build());
    // 10426 は宿泊・飲食が 80% だが、総数 100 人なので対象外
    expect(leaders.cityCount).toBe(1);
    expect(leaders.industries.find((row) => row.rankingKey === LODGING)!.leaders.map((row) => row.areaCode)).toEqual(['23211']);
  });
});

describe('節の頭の文', () => {
  it('最も多い産業と、全国より割合が高い産業が違うときは両方を書く', () => {
    const section = build().get('23211')!.industry!;
    const [first, second] = section.industries;
    const lead = cityIndustryLead(
      { ...section, industries: [{ ...first!, nationalSharePercent: 55 }, { ...second!, sharePercent: 30, nationalSharePercent: 10 }] },
      '豊田市'
    );
    expect(lead).toBe('豊田市の民営事業所で働く人は1,000人で、最も多いのは製造業の60.0%です。全国と比べて割合が目立って高いのは卸売業・小売業で、30.0%は全国の3.0倍です。');
  });

  it('人数が 50 人に満たない産業は、倍率が高くても「全国の何倍」と書かない', () => {
    const section = build().get('07546')!.industry!;
    const industries = section.industries.map((row) => ({ ...row, nationalSharePercent: 1 }));
    expect(cityIndustryLead({ ...section, industries }, '双葉町')).not.toContain('倍');
  });

  it('人口は最新の国勢調査からの増減を書く', () => {
    expect(cityPopulationLead(build().get('23211')!.population!, '豊田市')).toBe(
      '豊田市の人口は2025年に1,000人でした。2050年は900人と推計され、2025年より10.0%少ない人数です。'
    );
    expect(cityPopulationLead(build().get('10426')!.population!, '草津町')).toContain('2025年とほぼ同じ人数です');
  });
});
