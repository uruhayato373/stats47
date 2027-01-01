import { NATIONAL_AREA_CODE } from '@stats47/area';
import { describe, expect, it } from 'vitest';

import { buildRecipe, parseRecipe } from '../recipe';
import { OFFSET_PREFECTURE_CODE_TABLES, RICE_COST_2016_TABLES, remapCapitalCityCodes, remapPrimaryAreas, remapSinglePrefectureRegions } from '../ingest/city-source';
import { hoursMinutesToMinutes, remapSupplementAreas, rescaleSupplementValues } from '../ingest/shape';
import { mergeSupplementalValues } from '../supplemental-values';
import { listAllMetrics } from '../registry';
import type { MetricConfig } from '../types';

const v = (area: string, year: string, value: string) => ({
  '@area': area,
  '@time': `${year}000000`,
  $: value,
});

describe('mergeSupplementalValues', () => {
  it('主出典に無い年を補完表から足す (SSDS 2024 止まりに国勢調査 2025 を足す)', () => {
    const primary = [v('05000', '2020', '37.6'), v('05000', '2024', '39.5')];
    const census = [v('05000', '2025', '40.1'), v('05000', '2020', '37.6')];

    const merged = mergeSupplementalValues(primary, [
      { years: [2025], values: census },
    ]);

    expect(
      merged.values.map((x) => `${x['@time'].slice(0, 4)}:${x.$}`)
    ).toEqual(['2020:37.6', '2024:39.5', '2025:40.1']);
    expect(merged.suppliedYears).toEqual(['2025']);
    expect(merged.overlapYears).toEqual([]);
  });

  it('補完年は補完側を採り、主出典の同じ年は捨てて overlap として返す (推計値で国勢調査を上書きしない)', () => {
    const primary = [v('05000', '2025', '39.9')];
    const census = [v('05000', '2025', '40.1')];

    const merged = mergeSupplementalValues(primary, [
      { years: [2025], values: census },
    ]);

    expect(merged.values.map((x) => x.$)).toEqual(['40.1']);
    expect(merged.overlapYears).toEqual(['2025']);
  });

  it('補完表の指定外の年は採らない (同じ表の 2020 組替値などを混ぜない)', () => {
    const merged = mergeSupplementalValues(
      [],
      [{ years: [2025], values: [v('13000', '2020', '1')] }]
    );

    expect(merged.values).toEqual([]);
    expect(merged.suppliedYears).toEqual([]);
  });

  it('補完が無ければ主出典をそのまま返す', () => {
    const primary = [v('01000', '2024', '1')];
    expect(mergeSupplementalValues(primary, []).values).toEqual(primary);
  });
});

describe('buildRecipe — supplementalSources', () => {
  const base: MetricConfig = {
    key: 'ratio-65-plus',
    title: '65歳以上人口割合',
    unit: '％',
    category: 'population',
    source: { kind: 'estat', statsDataId: '0000010201', cdCat01: '#A03503' },
    entities: ['prefecture'],
    years: 'all',
    visualization: {
      domain: { mode: 'extent' },
      colorScheme: 'interpolateBlues',
      colorSchemeType: 'sequential',
      trendDomain: { mode: 'extent', padding: 0.08 },
      comparisonDomain: { mode: 'extent', padding: 0.05 },
    },
  };
  const withSupplement: MetricConfig = {
    ...base,
    supplementalSources: [
      {
        years: [2025],
        source: {
          kind: 'estat',
          statsDataId: '0004065933',
          cdTab: '2025_42',
          cdCat01: '0',
          cdCat02: '0',
          cdCat03: '3',
        },
        reason: 'SSDS に 2025 年国勢調査が未反映',
      },
    ],
  };

  it('補完があれば derived になり、オンデマンド経路が主出典だけを叩かない', () => {
    expect(buildRecipe(base).derived).toBe(false);
    expect(buildRecipe(withSupplement).derived).toBe(true);
  });

  it('補完の有無で configHash が変わる (再取り込みが要ると監査が検出できる)', () => {
    expect(buildRecipe(withSupplement).configHash).not.toBe(
      buildRecipe(base).configHash
    );
  });

  it('R2 に焼いたレシピを読み戻しても補完が残る', () => {
    const recipe = buildRecipe(withSupplement);
    const parsed = parseRecipe(JSON.parse(JSON.stringify(recipe)));

    expect(parsed?.ops?.supplements).toEqual([
      {
        years: [2025],
        estatParams: {
          statsDataId: '0004065933',
          cdTab: '2025_42',
          cdCat01: '0',
          cdCat02: '0',
          cdCat03: '3',
        },
      },
    ]);
  });
});

describe('rescaleSupplementValues — 補完の表だけ原単位が違うとき', () => {
  const vals = [v('13000', '2025', '1234.5'), v('14000', '2025', '***')];

  it('補完の倍率を主出典の倍率の下で効く相対倍率に直す (主 千円→万円 0.1、補完 円→万円 0.0001 なら ×0.001)', () => {
    const out = rescaleSupplementValues(vals, 0.0001, 0.1);
    expect(out.map((x) => x.$)).toEqual(['1.2345', '***']);
    // 元の値 (取得キャッシュ) は書き換えない
    expect(vals[0].$).toBe('1234.5');
  });

  it('主出典に倍率が無ければ補完の倍率をそのまま掛ける', () => {
    expect(rescaleSupplementValues(vals, 0.1, undefined)[0].$).toBe('123.45');
  });

  it('補完が倍率を宣言しなければ主出典と同じ原単位として何もしない', () => {
    expect(rescaleSupplementValues(vals, undefined, 0.1)).toEqual(vals);
  });
});

describe('hoursMinutesToMinutes — 「時間.分」で書かれた表', () => {
  it('小数部を 60 進の分として読む (7.45 は 7 時間 45 分。0.1 は 10 分で、0.1 時間ではない)', () => {
    const out = hoursMinutesToMinutes([v('13000', '1996', '7.45'), v('14000', '1996', '0.1'), v('15000', '1996', '8.00'), v('16000', '1996', '***')]);
    expect(out.map((x) => x.$)).toEqual(['465', '10', '480', '***']);
  });

  it('分が 60 以上なら別の書き方の表なので止める', () => {
    expect(() => hoursMinutesToMinutes([v('13000', '1996', '7.75')])).toThrow(/時間.分/);
  });
});

describe('buildRecipe — supplementalSources の valueScale と entities', () => {
  const cfg = (sup: Record<string, unknown>): MetricConfig =>
    ({
      key: 'm', title: 't', unit: '万円', category: 'population',
      source: { kind: 'estat', statsDataId: '0000010201', cdCat01: '#A', valueScale: 0.1 },
      entities: ['prefecture', 'city'], years: 'all',
      supplementalSources: [{ years: [2025], source: { kind: 'estat', statsDataId: '0004065933', cdTab: '1' }, reason: 'r', ...sup }],
    }) as unknown as MetricConfig;

  it('宣言すると configHash が動き、読み戻しても残る', () => {
    const plain = buildRecipe(cfg({}));
    const scaled = buildRecipe(cfg({ valueScale: 0.0001, entities: ['prefecture'] }));
    expect(scaled.configHash).not.toBe(plain.configHash);
    const parsed = parseRecipe(JSON.parse(JSON.stringify(scaled)));
    expect(parsed?.ops?.supplements?.[0]).toMatchObject({ valueScale: 0.0001, entities: ['prefecture'] });
    // 未宣言の補完には余計なキーを足さない
    expect(plain.ops?.supplements?.[0]).not.toHaveProperty('valueScale');
    expect(plain.ops?.supplements?.[0]).not.toHaveProperty('entities');
  });
});

describe('補完の地域写像と率の作り方', () => {
  const cfg = (sup: Record<string, unknown>): MetricConfig =>
    ({
      key: 'm', title: 't', unit: '％', category: 'economy',
      source: { kind: 'estat', statsDataId: '0000010212', cdCat01: '#L04101' },
      entities: ['prefecture'], years: 'all',
      supplementalSources: [{ years: [2025], reason: 'r', ...sup }],
    }) as unknown as MetricConfig;

  it('県庁所在市コードを県コードへ写し、県庁所在市ではない政令市と全国・地方は捨てる', () => {
    const rows = ['13100', '01100', '14100', '14130', '27140', NATIONAL_AREA_CODE, '00042', '47201'].map((a) => v(a, '2025', '1'));
    expect(remapCapitalCityCodes(rows).map((x) => x['@area'])).toEqual(['13000', '01000', '14000', '47000']);
  });

  it('県庁所在市ではない一般の市は捨てる (小売物価統計は函館・八王子・宇部なども持ち、県の行が重なる)', () => {
    const rows = ['01100', '01202', '13100', '13201', '35202', '35203', '40100', '40130'].map((a) => v(a, '2025', a));
    expect(remapCapitalCityCodes(rows).map((x) => x.$)).toEqual(['01100', '13100', '35203', '40130']);
  });

  it('政令市になる前のコードは、同じ年に今のコードの行が無いときだけ使う', () => {
    const rows = [v('22201', '2004', '10'), v('22100', '2025', '20'), v('22201', '2025', '99')];
    expect(remapCapitalCityCodes(rows).map((x) => [x['@area'], x['@time'].slice(0, 4), x.$])).toEqual([
      ['22000', '2025', '20'],
      ['22000', '2004', '10'],
    ]);
  });

  it('主出典の areaRemap は県庁所在市の表だけに当たり、configHash を動かす', () => {
    const plain: MetricConfig = { ...cfg({}), supplementalSources: undefined, source: { kind: 'estat', statsDataId: '0003420453', cdCat02: '03701' } };
    const city: MetricConfig = { ...plain, source: { kind: 'estat', statsDataId: '0003420453', cdCat02: '03701', areaRemap: 'capital-city-code' } };
    const rows = [v('01100', '2025', '1'), v('01202', '2025', '2')];
    expect(remapPrimaryAreas(plain.source, rows)).toBe(rows);
    expect(remapPrimaryAreas(city.source, rows).map((x) => x['@area'])).toEqual(['01000']);
    expect(buildRecipe(city).configHash).not.toBe(buildRecipe(plain).configHash);
    expect(parseRecipe(JSON.parse(JSON.stringify(buildRecipe(city))))?.ops?.areaRemap).toBe('capital-city-code');
  });

  it('県 1 つだけの地方の行 (北海道地方・沖縄地方) を県へ写し、県の行に数値があればそちらを使う (値を 2 重にしない)', () => {
    const source = { kind: 'estat', statsDataId: '0003386384', areaRemap: 'single-prefecture-region' } as const;
    const rows = ['00042', '00043', '00057', '02000'].map((x) => v(x, '2016', x));
    expect(remapPrimaryAreas(source, rows).map((x) => x['@area'])).toEqual(['00043', '02000', '01000', '47000']);
    // 2016 年は県の行に数値がある。2017 年は県の行が「…」なので地方の行を使う
    const mixed = [v('00042', '2016', '9'), v('01000', '2016', '1'), v('00042', '2017', '2'), v('01000', '2017', '…'), v('00057', '2017', '3')];
    expect(remapSinglePrefectureRegions(mixed).map((x) => [x['@area'], x['@time'].slice(0, 4), x.$])).toEqual([['01000', '2016', '1'], ['01000', '2017', '2'], ['47000', '2017', '3']]);
    // 経済産業局の管区・集落営農の全国農業地域も同じ。農林水産省の地域区分がある表では 00004 (東北など別の意味) に触らない
    expect(remapSinglePrefectureRegions([v('90010', '2010', '1'), v('90090', '2010', '2')]).map((x) => x['@area'])).toEqual(['01000', '47000']);
    expect(remapSinglePrefectureRegions([v('00004', '2010', '1'), v('00014', '2010', '2')]).map((x) => x['@area'])).toEqual(['01000', '47000']);
    expect(remapSinglePrefectureRegions([v('N0002', '2003', '1'), v('47000', '2003', '2')]).map((x) => x['@area'])).toEqual(['47000', '01000']);
    expect(remapSinglePrefectureRegions([v('00042', '2010', '1'), v('00004', '2010', '2')]).map((x) => x['@area'])).toEqual(['00004', '01000']);
    const plain = { ...cfg({}), supplementalSources: undefined, source: { kind: 'estat', statsDataId: '0003386384' } } as MetricConfig;
    expect(parseRecipe(JSON.parse(JSON.stringify(buildRecipe({ ...plain, source }))))?.ops?.areaRemap).toBe('single-prefecture-region');
  });

  it('県コードが 2 つずれた表 (工業統計 2017〜2020 年の産業編) を戻し、ずれていない表では止める', () => {
    const rows = ['00015', '02000', '03000', '15000', '15100', '49000'].map((x) => v(x, '2020', x));
    expect(remapSupplementAreas(rows, 'prefecture-code-offset-2').map((x) => [x['@area'], x.$])).toEqual([['01000', '03000'], ['13000', '15000'], ['47000', '49000']]);
    expect(() => remapSupplementAreas(['01000', '13000', '47000'].map((x) => v(x, '2020', '1')), 'prefecture-code-offset-2')).toThrow('prefecture-code-offset-2');
    // 沖縄に事業所が無い業種は 49000 の行が無い。それでもずれた表なので戻す
    expect(remapSupplementAreas([v('03000', '2020', '1'), v('48000', '2020', '2')], 'prefecture-code-offset-2').map((x) => x['@area'])).toEqual(['01000', '46000']);
  });

  it('県コードのずれの指定は、表の地域名でずれを確かめた表だけに付いている', () => {
    const used = listAllMetrics().flatMap((m) => [
      ...(m.source.kind === 'estat' && m.source.areaRemap === 'prefecture-code-offset-2' ? [m.source.statsDataId] : []),
      ...(m.supplementalSources ?? []).filter((x) => x.areaRemap === 'prefecture-code-offset-2').map((x) => (x.source as { statsDataId: string }).statsDataId),
    ]);
    expect(used.length).toBeGreaterThan(0);
    expect([...new Set(used)].filter((id) => !OFFSET_PREFECTURE_CODE_TABLES.has(id))).toEqual([]);
  });

  it('米生産費の 2016 年の表は、関東と北陸の 10 県の値を本当の県へ戻し、ほかの表には使わせない', () => {
    // 原典の「茨城」の欄には新潟の値、「神奈川」の欄には栃木の値が入っている
    const rows = [v('07000', '2016', '7'), v('08000', '2016', '15'), v('14000', '2016', '9'), v('18000', '2016', '14'), v('19000', '2016', '19')];
    expect(remapSupplementAreas(rows, 'rice-cost-2016-order').map((x) => [x['@area'], x.$])).toEqual([['07000', '7'], ['15000', '15'], ['09000', '9'], ['14000', '14'], ['19000', '19']]);
    expect(() => remapSupplementAreas([v('08000', '2018', '1')], 'rice-cost-2016-order')).toThrow('2016 年の表ではない');
    const tables = (remapped: boolean) => new Set(listAllMetrics().flatMap((m) => (m.supplementalSources ?? [])
      .filter((x) => (x.areaRemap === 'rice-cost-2016-order') === remapped)
      .map((x) => (x.source as { statsDataId?: string }).statsDataId ?? '')));
    expect([...tables(true)].sort()).toEqual([...RICE_COST_2016_TABLES].sort());
    expect([...tables(false)].filter((id) => RICE_COST_2016_TABLES.has(id))).toEqual([]);
  });

  it('過去の年の表でも、県 1 つだけの地方の行が県へ写り、レシピに残る (北海道と沖縄が黙って落ちない)', () => {
    expect(remapSupplementAreas([v('00042', '2016', '1'), v('00057', '2016', '2')], 'single-prefecture-region').map((x) => x['@area'])).toEqual(['01000', '47000']);
    const supplementalSources = [{ years: [2016], source: { kind: 'estat' as const, statsDataId: '0003386384' }, reason: '前の回の表', areaRemap: 'single-prefecture-region' as const }];
    expect(parseRecipe(JSON.parse(JSON.stringify(buildRecipe({ ...cfg({}), supplementalSources }))))?.ops?.supplements?.[0]?.areaRemap).toBe('single-prefecture-region');
  });

  it('家計調査の地域コード (NN003) も県コードへ写し、方式を指定しなければそのまま', () => {
    const rows = [v('01003', '2025', '1'), v('40004', '2025', '2'), v('40003', '2025', '3')];
    expect(remapSupplementAreas(rows, 'kakei-capital-city').map((x) => x['@area'])).toEqual(['01000', '40000']);
    expect(remapSupplementAreas(rows, undefined)).toBe(rows);
  });

  it('axisSum は configHash を動かし、読み戻しても残る (年齢階級の合計。コードは整列した正準形)', () => {
    const plain = buildRecipe(cfg({ source: { kind: 'estat', statsDataId: '0004065920', cdTab: '2025_01', cdCat01: '0', cdCat02: '0' } }));
    const summed = buildRecipe(
      cfg({
        source: {
          kind: 'estat', statsDataId: '0004065920', cdTab: '2025_01', cdCat01: '0', cdCat02: '0',
          axisSum: { axis: 'cat03', codes: ['14', '13', '15'] },
        },
      }),
    );
    expect(summed.configHash).not.toBe(plain.configHash);
    const parsed = parseRecipe(JSON.parse(JSON.stringify(summed)));
    expect(parsed?.ops?.supplements?.[0]).toMatchObject({ axisSum: { axis: 'cat03', codes: ['13', '14', '15'] } });
    // 順序違いの宣言は同じレシピ (hash が揺れない)
    const reordered = buildRecipe(
      cfg({
        source: {
          kind: 'estat', statsDataId: '0004065920', cdTab: '2025_01', cdCat01: '0', cdCat02: '0',
          axisSum: { axis: 'cat03', codes: ['13', '15', '14'] },
        },
      }),
    );
    expect(reordered.configHash).toBe(summed.configHash);
  });

  it('axisRatio・timeScope・areaRemap は configHash を動かし、読み戻しても残る (コードは整列した正準形)', () => {
    const plain = buildRecipe(cfg({ source: { kind: 'estat', statsDataId: '0004052037', cdTab: '2', cdCat01: '0001' } }));
    const rich = buildRecipe(
      cfg({
        source: {
          kind: 'estat', statsDataId: '0004065865', cdTab: '2025_16', cdTime: undefined, timeScope: 'annual',
          axisRatio: { axis: 'cat03', numeratorCodes: ['11', '3'], denominatorCodes: ['0'] },
        },
        areaRemap: 'capital-city-code',
      }),
    );
    expect(rich.configHash).not.toBe(plain.configHash);
    const parsed = parseRecipe(JSON.parse(JSON.stringify(rich)));
    expect(parsed?.ops?.supplements?.[0]).toMatchObject({
      timeScope: 'annual',
      areaRemap: 'capital-city-code',
      axisRatio: { axis: 'cat03', numeratorCodes: ['11', '3'], denominatorCodes: ['0'] },
    });
    // 順序違いの宣言は同じレシピ (hash が揺れない)
    const reordered = buildRecipe(
      cfg({
        source: {
          kind: 'estat', statsDataId: '0004065865', cdTab: '2025_16', timeScope: 'annual',
          axisRatio: { axis: 'cat03', numeratorCodes: ['3', '11'], denominatorCodes: ['0'] },
        },
        areaRemap: 'capital-city-code',
      }),
    );
    expect(reordered.configHash).toBe(rich.configHash);
  });
});
