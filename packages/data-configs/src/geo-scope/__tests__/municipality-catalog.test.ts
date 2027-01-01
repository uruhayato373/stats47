import { describe, expect, it } from 'vitest';

import {
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  KNOWN_MUNICIPALITY_THEME_SLUGS,
  MUNICIPALITY_THEME_CATALOGS,
  buildKnownMunicipalityRankingKeys,
  buildKnownMunicipalityThemeSlugs,
  getMunicipalityMetricAvailability,
  isMunicipalityStatisticsScope,
  listMunicipalityMetricAvailability,
  toGeoScopeStorageEntityKind,
  validateMunicipalityCatalogs,
} from '..';
import { cityEstatSource } from '../../ingest/city-source';
import { METRICS_REGISTRY } from '../../registry';
import {
  SSDS_EXPANSION_POSITIVE_ONLY_KEYS,
  SSDS_EXPANSION_THEME_METRICS,
} from '../municipality-ssds-expansion';

describe('municipality geo scope and catalog', () => {
  it('municipality-setと個別municipalityだけを自治体scopeと判定する', () => {
    expect(isMunicipalityStatisticsScope({ kind: 'municipality-set' })).toBe(
      true
    );
    expect(
      isMunicipalityStatisticsScope({
        kind: 'municipality',
        municipalityCode: '01100',
        prefectureCode: '01000',
      })
    ).toBe(true);
    expect(isMunicipalityStatisticsScope({ kind: 'prefecture-set' })).toBe(
      false
    );
    expect(isMunicipalityStatisticsScope({ kind: 'japan' })).toBe(false);
  });

  it('municipalityを既存storageのcityへ一箇所で変換し、日本を県へ誤変換しない', () => {
    expect(toGeoScopeStorageEntityKind({ kind: 'municipality-set' })).toBe(
      'city'
    );
    expect(
      toGeoScopeStorageEntityKind({
        kind: 'municipality',
        municipalityCode: '01100',
        prefectureCode: '01000',
      })
    ).toBe('city');
    expect(toGeoScopeStorageEntityKind({ kind: 'prefecture-set' })).toBe(
      'prefecture'
    );
    expect(() => toGeoScopeStorageEntityKind({ kind: 'japan' })).toThrow(
      /does not use prefecture\/city storage/
    );
  });

  it('active city metric 全件を候補母集団として列挙し、全件に理由を持つ', () => {
    const entries = listMunicipalityMetricAvailability();
    // 母集団は MetricConfig SSOT から導出する (件数を直書きすると city entity を持つ config を
    // 1 本足すたびに落ちる。2026-09-16 に 184→188 で実際に落ちた)。
    const expectedKeys = Object.values(METRICS_REGISTRY)
      .filter((metric) => metric.isActive && metric.entities.includes('city'))
      .map((metric) => metric.key)
      .sort();
    expect(entries.map((entry) => entry.metricKey).sort()).toEqual(expectedKeys);
    expect(entries.length).toBeGreaterThanOrEqual(184);
    for (const { availability } of entries) {
      if (availability.status !== 'published') {
        expect(availability.reason.length).toBeGreaterThan(0);
      }
    }
  });

  it('公開集合はcatalogの人手判定から導出され、除外判断が漏れない', () => {
    expect(
      getMunicipalityMetricAvailability('elderly-population-ratio')
    ).toMatchObject({
      status: 'published',
      valuePolicy: { minExclusive: 0, maxInclusive: 100 },
    });
    // 2026-09-01 に unknown を解消 (0 = 行政区+特別区部のみ、と実測) → published
    expect(
      getMunicipalityMetricAvailability('fiscal-strength-index')
    ).toMatchObject({ status: 'published', valuePolicy: { minExclusive: 0 } });
    expect(
      getMunicipalityMetricAvailability(
        'culture-recreation-cost-all-households'
      ).status
    ).toBe('unsupported');
    expect(MUNICIPALITY_THEME_CATALOGS['aging-society'].status).toBe('active');
    expect(MUNICIPALITY_THEME_CATALOGS['local-finance'].status).toBe('active');

    // 全量公開 (2026-09-01 オーナー指示): 候補184 − 除外13 = 171。
    // 除外13 = cities.json不在4 + 値重複7 + データ品質監査未了2 (理由はcatalogのunsupported/unknownに記録)。
    // 2026-09-16 以降に足された city entity 付き config (火災 2・自動車保険 2 等) は catalog 未登録 = unknown で、
    // 公開集合 171 には入らない (公開時に catalog へ published を書く)。
    // 2026-10-21: 令和7年国勢調査の5年間の増減 3 件を監査して published に足した (171 → 174)。
    // 2026-10-22: 主要湖沼面積を 0 (湖が無い) を除いて公開、工業地地価は 2005 年のみのため非公開に確定 (174 → 175)。
    // 2026-10-22: 社会・人口統計体系の未使用コード 733 を e-Stat 実測で判定し 541 件を公開 (175 → 716)。
    // 判定の記録と件数の内訳は municipality-ssds-expansion.ts。
    // 2026-11-01: 住宅・土地統計調査の 13 指標と待機児童率を R2 に取り込んで公開 (716 → 730)。家計の費目 4 件は
    // 市区町村の表が無いと確かめて unknown → unsupported。
    // 2026-11-16: 値が全行一致した重複 3 件 (manufacturing-shipment・per-taxpayer-income・retail-stores-per) を外して寄せた (730 → 727)。
    // 2026-12-24: R2 に値があり原表と全件一致した産業の 4 件を公開 (727 → 731)。残りの city 指標もすべて判定を記録した。
    // 2026-12-24: ふるさと納税 2・米 3・居住期間と転入 4・田の面積・標準財政規模・着工床面積・1事業所あたり出荷額・通勤 60 分以上を R2 に取り込んで公開 (731 → 745)。
    // 2026-12-25: 国外からの転入・国外への転出 4 と年齢別の転入超過数 6 を R2 に取り込み、原表と照合して公開 (745 → 755)。
    // 2027-01-01: 県と同じ表に市区町村の値がある 1,340 件を R2 に取り込み、cities.json が全件あることと値の数・種類を確かめて公開 (755 → 2,095)。
    // 2027-01-01: 農林業センサス・作物統計など市区町村の表から 513 件、経済センサスの小分類などから 932 件、12-26 に値を確かめた国勢調査・地方財政などの 13 件を R2 に取り込んで公開。同じ値になる 9 件と、世帯数の表しか無い 1 件は外した (2,095 → 3,543)。
    expect(KNOWN_MUNICIPALITY_RANKING_KEYS.size).toBe(3543);
    for (const key of [
      'manufacturing-gross-value-added',
      'manufacturing-value-added-ratio',
      'wholesale-establishments',
      'retail-employees',
    ]) {
      expect(KNOWN_MUNICIPALITY_RANKING_KEYS.has(key)).toBe(true);
    }
    // 判定の無い指標は unknown として残る。残っていないことを確かめる (新しい city 指標を足したら台帳に判定を書く)
    expect(
      listMunicipalityMetricAvailability()
        .filter(({ availability }) => availability.status === 'unknown')
        .map(({ metricKey }) => metricKey)
    ).toEqual([]);
    for (const key of [
      'total-population',
      'fiscal-strength-index',
      'number-of-establishments-manufacturing',
      'vacant-housing-ratio',
      'moving-in-excess-rate-japanese',
      'agricultural-output',
      'major-lake-area',
    ]) {
      expect(KNOWN_MUNICIPALITY_RANKING_KEYS.has(key)).toBe(true);
    }
    // 値重複・データ品質・cities不在の除外が公開集合に混ざらないこと
    for (const key of [
      'ratio-65-plus',
      'population-density-habitable',
      'retail-store-count-alt',
      'penal-code-offenses-recognized-per-1000',
      'industrial-land-price',
      'culture-recreation-cost-all-households',
    ]) {
      expect(KNOWN_MUNICIPALITY_RANKING_KEYS.has(key)).toBe(false);
    }
    // 2026-10-22: 拡充分を受けるテーマを 10 件新設 (19 → 29)
    // 2026-11-01: 住宅・土地統計調査の住環境のテーマを公開 (29 → 30)
    expect(KNOWN_MUNICIPALITY_THEME_SLUGS.size).toBe(30);
    for (const slug of ['aging-society', 'population', 'local-finance', 'establishments']) {
      expect(KNOWN_MUNICIPALITY_THEME_SLUGS.has(slug)).toBe(true);
    }
  });

  // MUNI-RANKING-DENSITY-MISSING-01: population-density-habitable は active で cities.json (R2) もあるのに
  // 市区町村ランキングが無い。原因は欠落ではなく、可住地面積1km²当たり人口密度の別名 (15,304 行の観測値が
  // population-density-per-km2-inhabitable-area と完全一致) として台帳で unsupported にしているため。
  // 重複を理由に外した key は、必ず公開側の相手を指し、その相手が公開されていること。
  // 相手まで外れると、同じ統計の市区町村ランキングがサイトから消える。
  it('重複を理由に除外した指標は、公開済みの相手を台帳の理由に書いている', () => {
    const duplicates = listMunicipalityMetricAvailability().flatMap(({ metricKey, availability }) => {
      if (availability.status !== 'unsupported') return [];
      const partner = availability.reason.match(/^([a-z0-9][a-z0-9-]*) /)?.[1];
      return partner && METRICS_REGISTRY[partner] ? [{ metricKey, partner }] : [];
    });
    // 理由の書き方が変わって 1 件も拾えなくなる (検査が空振りする) ことを防ぐ
    expect(duplicates.map((d) => d.metricKey)).toContain('population-density-habitable');
    expect(duplicates.length).toBeGreaterThanOrEqual(7);
    for (const { metricKey, partner } of duplicates) {
      expect(KNOWN_MUNICIPALITY_RANKING_KEYS.has(partner), `${metricKey} の相手 ${partner} が公開されていない`).toBe(true);
      expect(KNOWN_MUNICIPALITY_RANKING_KEYS.has(metricKey), `${metricKey} が重複なのに公開集合にある`).toBe(false);
    }
    expect(
      duplicates.find((d) => d.metricKey === 'population-density-habitable')?.partner
    ).toBe('population-density-per-km2-inhabitable-area');
  });

  // 県の表と市区町村の表で ID が違っても、取り込みは同じ市区町村の表を読む。登録の ID でなく取り込みが使う条件で比べる。
  it('同じ表・同じ項目から値を取る指標を、市区町村ランキングに 2 つ公開しない', () => {
    const citySourceKey = (metricKey: string): string | null => {
      const config = METRICS_REGISTRY[metricKey];
      if (config?.source.kind !== 'estat') return null;
      const source = cityEstatSource(config, config.source);
      if (!source) return null;
      const { displayName: _displayName, url: _url, ...conditions } = source;
      return JSON.stringify(Object.entries(conditions).sort(([a], [b]) => a.localeCompare(b)));
    };
    // 2026-11-16 に寄せた組を同じ取得元と判定できること (比べ方が空振りしていない)
    expect(citySourceKey('manufacturing-shipment')).toBe(citySourceKey('manufacturing-shipment-amount'));

    const keysBySource = new Map<string, string[]>();
    for (const metricKey of KNOWN_MUNICIPALITY_RANKING_KEYS) {
      const source = citySourceKey(metricKey);
      if (source) keysBySource.set(source, [...(keysBySource.get(source) ?? []), metricKey]);
    }
    expect(keysBySource.size).toBeGreaterThan(0);
    // 死因の分類が 2017 年に変わり、同じ表を前後で分けた組 (asthma-death-count など) は、年が重ならないので同じ値にならない
    const yearsOf = (key: string): readonly number[] | null => {
      const { years } = METRICS_REGISTRY[key].years as { years?: readonly number[] };
      return years ?? null;
    };
    const overlaps = (a: string, b: string) => {
      const [left, right] = [yearsOf(a), yearsOf(b)];
      return !left || !right || left.some((year) => right.includes(year));
    };
    expect(
      [...keysBySource.values()].filter((keys) =>
        keys.some((a, i) => keys.slice(i + 1).some((b) => overlaps(a, b)))
      )
    ).toEqual([]);
  });

  it('published city metricだけをmunicipality known集合へ導出する', () => {
    const known = buildKnownMunicipalityRankingKeys({
      'elderly-population-ratio': {
        status: 'published',
        entityPolicyKey: 'standard-municipality-v1',
        comparisonModes: ['ranking'],
      },
    });
    expect([...known]).toEqual(['elderly-population-ratio']);

    expect(() =>
      buildKnownMunicipalityRankingKeys({
        'abortion-rate': {
          status: 'published',
          entityPolicyKey: 'standard-municipality-v1',
          comparisonModes: ['ranking'],
        },
      })
    ).toThrow(/must be active and support city/);
  });

  it('active themeはpublished metricだけで構成する', () => {
    const knownRanking = new Set(['elderly-population-ratio']);
    const knownThemes = buildKnownMunicipalityThemeSlugs(
      {
        'aging-society': {
          ...MUNICIPALITY_THEME_CATALOGS['aging-society'],
          metricKeys: ['elderly-population-ratio'],
          status: 'active',
        },
      },
      knownRanking
    );
    expect([...knownThemes]).toEqual(['aging-society']);
  });

  it('catalogの実在・active・city・policy整合にerrorがない', () => {
    expect(validateMunicipalityCatalogs()).toEqual([]);
  });
});

describe('社会・人口統計体系の拡充 (2026-10-22)', () => {
  it('拡充の指標は既存の判定と重ならず、すべて公開・テーマ所属・市区町村対応になる', () => {
    const expansionKeys = Object.values(SSDS_EXPANSION_THEME_METRICS).flat();
    expect(new Set(expansionKeys).size).toBe(expansionKeys.length);
    expect(expansionKeys).toHaveLength(541);
    for (const key of expansionKeys) {
      expect(KNOWN_MUNICIPALITY_RANKING_KEYS.has(key)).toBe(true);
    }
  });

  it('0 の多い指標だけが 0 を除いて順位を付ける', () => {
    for (const key of SSDS_EXPANSION_POSITIVE_ONLY_KEYS) {
      expect(getMunicipalityMetricAvailability(key)).toMatchObject({ valuePolicy: { minExclusive: 0 } });
    }
    expect(getMunicipalityMetricAvailability('private-establishments')).not.toHaveProperty('valuePolicy');
  });

  it('テーマページの重さの予算を守るため、1 テーマの指標は 60 件以下', () => {
    for (const theme of Object.values(MUNICIPALITY_THEME_CATALOGS)) {
      expect(theme.metricKeys.length, theme.slug).toBeLessThanOrEqual(60);
    }
  });
});
