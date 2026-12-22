import { authoredNormalizationType, isAuthoredRatioOption } from '@stats47/types';
import { describe, expect, it } from 'vitest';

import { getMetricConfig } from '../../registry';
import { THEME_CATALOGS } from '..';

const SAFETY_CATALOG = THEME_CATALOGS['safety'];

// e-Stat 項目定義: https://www.e-stat.go.jp/koumoku/sihyo_keisansiki/{K,I}
const rates = [
  ['penal-code-offenses-recognized-per-1000', '#K06101', '人口千人当たり', '件'],
  ['annual-emergency-dispatches-per-1000', '#I11201', '人口千人当たり', '件'],
  ['building-fire-count-per-100-thousand-people', '#K02101', '人口10万人当たり', '件'],
  ['traffic-accident-count-per-population', '#K04101', '人口10万人当たり', '件'],
  ['traffic-accident-deaths-per-100k', '#K04106', '人口10万人当たり', '人'],
  ['traffic-accident-injuries-per-100k', '#K04107', '人口10万人当たり', '人'],
  ['theft-offenses-recognized-per-1000', '#K06104', '人口千人当たり', '件'],
  ['juvenile-criminal-arrest-person-per-population', '#K06301', '14～19歳人口千人当たり', '人'],
  ['drug-enforcement-arrest-count-per-population', '#K06503', '人口10万人当たり', '件'],
  ['traffic-accident-deaths-per-100-accidents', '#K04202', '交通事故100件当たり', '人'],
  ['fire-damage-casualties-per-population', '#K02203', '人口10万人当たり', '人'],
  ['disaster-damage-amount-per-person', '#K07105', '人口1人当たり', '円'],
  ['suicides-per-100k', '#I06201', '日本人人口10万人当たり', '人'],
  ['accidental-deaths-per-100k', '#K08101', '人口10万人当たり', '人'],
  ['police-officer-count-per-population', '#K05103', '人口千人当たり', '人'],
] as const;

const rawKeys = [
  'serious-crime-per-100k', 'criminal-recognition-count', 'violent-crime-per-100k',
  'intellectual-crime-per-100k', 'traffic-accident-count', 'traffic-accident-casualties-elderly-65plus',
  'fire-deaths-per-100k', 'traffic-accident-injuries',
];
const otherRates = ['criminal-arrest-rate', 'theft-criminal-arrest-rate', 'suicide-rate-per-100k'];
// 2026-09-09 の章追加 (災害・消防・避難の章) で加わった指標。上の 26 件と違い、分母の意味はこのテストでは審査していない。
// 一覧を固定しておくのは、安全テーマへ指標を足したときにこのテストで審査対象かどうかを決めさせるため。
const chapterExtensionKeys = [
  'flood-damage-general-assets', 'flood-affected-municipalities', 'natural-disaster-deaths',
  'natural-disaster-missing-persons', 'natural-disaster-injured-persons', 'natural-disaster-destroyed-houses',
  'natural-disaster-half-destroyed-houses', 'natural-disaster-partially-damaged-houses',
  'disaster-recovery-expenses-prefecture', 'fire-department-water-count-per-100-thousand-people',
  'fire-department-member-count-per-100-thousand-people', 'fire-department-pump-car-count-per-100-thousand-people',
  'fire-department-emergency-car-count-per-100k', 'individual-evacuation-plan-coverage-rate',
  'individual-evacuation-plan-listed-persons', 'individual-evacuation-plan-covered-persons',
  'tsunami-evacuation-building-count', 'tsunami-evacuation-tower-count', 'disaster-relief-expenses-prefecture',
  'consumer-consultation-accepted-cases',
  // 2026-12-22 追加。人口10万人当たりは指標の subtitle とテーマの短い名前の両方に書いてある
  'heatstroke-emergency-transports-per-100k',
  // 消防の体制の実数。人口で割った値ではないので、分母の審査は要らない
  'fire-station-count', 'volunteer-firefighters', 'volunteer-fire-corps-count',
  'volunteer-fire-corps-branch-count', 'ambulance-vehicle-count',
  // 詳細索引に足したもの。率は分母を subtitle に書いてあり、講習の受講者数と児童の死傷者数は実数
  'traffic-accidents-party-a-age-75-plus-per-100k', 'snow-weather-traffic-accidents-per-100k',
  'domestic-violence-consultations-per-100k', 'building-fire-damage-amount-per-building-fire',
  'traffic-accident-casualties-elementary-pupils-7-12', 'elderly-driver-training-75plus',
];

/** 人口・面積で割る選択肢だけ (series は割り算をしないので除く) */
const ratioOptions = (metric: NonNullable<ReturnType<typeof getMetricConfig>>) =>
  (metric.calculation?.normalizationOptions ?? []).filter(isAuthoredRatioOption);

describe('安全テーマの人口当たり指標', () => {
  it.each(rates.map(([key, code, denominator, unit]) => ({ metric: getMetricConfig(key)!, code, denominator, unit })))('$metric.key は公式の分母をラベルへ保持し、再び人口や面積で割らない', ({ metric, code, denominator, unit }) => {
    expect(metric.source).toMatchObject({ kind: 'estat', cdCat01: code });
    expect(metric.unit).toBe(unit);
    expect(metric.subtitle).toBe(denominator);
    expect(metric.display?.conversionFactor).toBe(1);
    // 人口・面積で割る選択肢を持たない (series は別の指標の公表値を並べるだけで、割り算をしない。2026-11-25)
    expect(ratioOptions(metric)).toEqual([]);
    expect(metric.description).toContain(denominator);
    const entry = SAFETY_CATALOG.metrics.find(({ rankingKey }) => rankingKey === metric.key);
    expect(entry?.shortLabel).toContain(denominator);
    expect(metric.seoTitle).toContain(denominator);
    expect(metric.seoDescription).toContain(denominator);
  });

  it('全26定義を率と総数に分け、raw総数の正規化設定を保持する', () => {
    const reviewedKeys = [...rates.map(([key]) => key), ...rawKeys, ...otherRates];
    expect(SAFETY_CATALOG.metrics.map(({ rankingKey }) => rankingKey).sort()).toEqual([...reviewedKeys, ...chapterExtensionKeys].sort());
    for (const key of rawKeys) {
      const metric = getMetricConfig(key)!;
      expect(ratioOptions(metric).map(authoredNormalizationType), key).toEqual(['per_population', 'per_area']);
      expect(metric.description, key).not.toMatch(/人口.*当たり/);
    }
    for (const key of otherRates) expect(ratioOptions(getMetricConfig(key)!), key).toEqual([]);
    expect(JSON.stringify(SAFETY_CATALOG.charts)).not.toContain('"normalization"');
  });

  it('犯罪・救急・火災の図は分母を明示し、総数の図とは区別する', () => {
    // 2026-12-12 にカードと同じ指標を描く推移の図を外し、分母はカードの題で示す。図を戻すなら分母を題に書く
    const groupTitle = (key: string) => SAFETY_CATALOG.metricGroups?.find((group) => group.key === key)?.title;
    expect(groupTitle('crime-1')).toContain('人口千人当たり');
    expect(groupTitle('fire-emergency-1')).toContain('人口10万人当たり');
    expect(groupTitle('traffic-1')).toContain('人口10万人当たり');
    const crime = SAFETY_CATALOG.charts.find(({ componentKey }) => componentKey === 'crime-count-arrest-rate-trend');
    if (crime) expect(crime.title).toContain('人口千人当たり');
    const rateKeys = rates.map(([key]) => key);
    for (const chart of SAFETY_CATALOG.charts.filter(({ componentType }) => componentType === 'donut-chart')) {
      for (const key of rateKeys) expect(JSON.stringify(chart.componentProps)).not.toContain(key);
    }
  });
});
