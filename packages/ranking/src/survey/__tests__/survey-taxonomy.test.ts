import { describe, expect, it } from 'vitest';

import { METRICS_REGISTRY, type MetricRegistry } from '@stats47/data-configs';
import type { ThemeCatalog } from '@stats47/data-configs/theme-catalog';

import {
  extractBlogChartSourceReferences,
  resolveBlogChartSurveyTaxonomy,
  resolveSurveyTaxonomy,
  resolveThemeSurveyTaxonomy,
} from '../survey-taxonomy';

describe('resolveSurveyTaxonomy', () => {
  it.each([
    ['patent-application-count', 'patent-administration-annual-report'],
    ['patent-registration-count', 'patent-administration-annual-report'],
    ['patent-inventor-count', 'patent-administration-annual-report'],
    ['design-application-count', 'patent-administration-annual-report'],
    ['design-registration-count', 'patent-administration-annual-report'],
    ['trademark-application-count', 'patent-administration-annual-report'],
    ['trademark-registration-count', 'patent-administration-annual-report'],
    ['broadband-contract-count-excluding-39-4g', 'telecommunications-contract-share-quarterly'],
    ['broadband-service-contract-count', 'telecommunications-contract-share-quarterly'],
    ['delivery-hospital-count', 'medical-facility-survey'],
    ['delivery-clinic-count', 'medical-facility-survey'],
    ['buried-cultural-property-specialist-count', 'buried-cultural-property-statistics'],
    ['prefectural-cultural-property-protection-expenditure', 'local-cultural-administration-survey'],
    ['domestic-travel-consumption-by-destination', 'travel-tourism-consumption-survey'],
  ])('公式原表から追加した %s を元の資料 %s へ接続する', (metricKey, surveyId) => {
    const result = resolveSurveyTaxonomy({ metricKeys: [metricKey] }, METRICS_REGISTRY);
    expect(result.surveys.map((survey) => survey.id)).toEqual([surveyId]);
    expect(result.unresolvedMetricKeys).toEqual([]);
  });

  it('metricKey は既存 resolveSurveyLinkage と同じ master survey へ解決する', () => {
    const result = resolveSurveyTaxonomy(
      { metricKeys: ['grilled-eel-consumption-expenditure'] },
      METRICS_REGISTRY
    );
    expect(result.surveys.map((survey) => survey.id)).toEqual(['kakei-chousa']);
    expect(result.unresolvedMetricKeys).toEqual([]);
  });

  it('e-Stat param は既存の param 単一規則で原典へ解決する', () => {
    const result = resolveSurveyTaxonomy(
      { estatReferences: [{ statsDataId: '0000010103', cdCat01: '#A03506' }] },
      METRICS_REGISTRY
    );
    expect(result.surveys.map((survey) => survey.id)).toContain('census');
  });

  it.each([
    ['0000010103', 'C3702', 'freight-regional-flow-survey'],
    ['0000010101', 'A5103', 'resident-registry-migration-report'],
    ['0000010110', 'J5104', 'pension-insurance-annual-report'],
    ['0000010111', 'K3101', 'traffic-accident-statistics'],
    ['0000010209', '#I15106', 'national-medical-expenditure'],
    ['0000010210', '#J05208', 'late-elderly-medical-annual-report'],
  ])(
    'SSDS 原典 %s/%s を master survey %s へ正規化する',
    (statsDataId, cdCat01, surveyId) => {
      const result = resolveSurveyTaxonomy(
        { estatReferences: [{ statsDataId, cdCat01 }] },
        METRICS_REGISTRY
      );
      expect(result.surveys.map((survey) => survey.id)).toContain(surveyId);
    }
  );

  it.each([
    ['0003130738', 'port-statistics'],
    ['0003441258', 'retail-price-survey'],
    ['0003348240', 'kakei-chousa'],
    ['0003343671', 'kakei-chousa'],
    ['0003343670', 'kakei-chousa'],
    ['0003427113', 'cpi-annual'],
    ['0003423613', 'resident-registry-migration-report'],
  ])(
    'registry 外の一次統計 %s も statsDataId override で %s へ解決する',
    (statsDataId, surveyId) => {
      const result = resolveSurveyTaxonomy(
        { estatReferences: [{ statsDataId }] },
        METRICS_REGISTRY
      );
      expect(result.surveys.map((survey) => survey.id)).toContain(surveyId);
    }
  );

  it('幽霊 metric と未登録 statsDataId を未解決として保持する', () => {
    const result = resolveSurveyTaxonomy(
      {
        metricKeys: ['ghost-metric'],
        estatReferences: [{ statsDataId: '9999999999' }],
      },
      METRICS_REGISTRY
    );
    expect(result.surveys).toEqual([]);
    expect(result.unresolvedMetricKeys).toEqual(['ghost-metric']);
    expect(result.unresolvedEstatReferences).toEqual([
      { statsDataId: '9999999999' },
    ]);
  });

  it('原典名は共通辞書を経由し、master に実在する調査だけへ解決する', () => {
    const result = resolveSurveyTaxonomy(
      { sourceNames: ['過去の気象データ', '存在しない資料源'] },
      METRICS_REGISTRY
    );
    expect(result.surveys.map((survey) => survey.id)).toEqual([
      'weather-statistics',
    ]);
    expect(result.resolvedSourceNames).toEqual(['過去の気象データ']);
    expect(result.unresolvedSourceNames).toEqual(['存在しない資料源']);
  });

  it.each(['future-population', 'future-population-change-rate-2050'])(
    'IPSS 指標 %s の版付き正式名を既存の調査へ接続する',
    (metricKey) => {
      const result = resolveSurveyTaxonomy(
        { metricKeys: [metricKey] },
        METRICS_REGISTRY
      );
      expect(result.surveys.map((survey) => survey.id)).toEqual([
        'population-projection',
      ]);
      expect(result.unresolvedMetricKeys).toEqual([]);
    }
  );

  it.each([
    ['avg-salary-all-prefecture', 'local-public-employee-salary'],
    ['public-phone-count', 'telecommunications-service-contract-report'],
  ])(
    'metric %s を正式な master survey %s へ解決する',
    (metricKey, surveyId) => {
      const result = resolveSurveyTaxonomy(
        { metricKeys: [metricKey] },
        METRICS_REGISTRY
      );
      expect(result.surveys.map((survey) => survey.id)).toContain(surveyId);
      expect(result.unresolvedMetricKeys).toEqual([]);
    }
  );
});

describe('resolveThemeSurveyTaxonomy', () => {
  const catalog: ThemeCatalog = {
    key: 'fixture',
    title: 'fixture',
    description: '',
    category: 'demographics',
    usage: 'theme',
    metrics: [
      {
        rankingKey: 'grilled-eel-consumption-expenditure',
        shortLabel: 'うなぎ',
        role: 'primary',
      },
    ],
    charts: [
      {
        componentKey: 'estat-chart',
        componentType: 'line-chart',
        title: '人口',
        componentProps: {
          seriesRefs: [{ metricKey: 'total-population', area: 'national' }],
        },
        sortOrder: 1,
      },
      {
        componentKey: 'markdown',
        componentType: 'markdown-section',
        title: '解説',
        componentProps: { markdown: '本文' },
        sortOrder: 2,
      },
    ],
  };

  it('指標IDによる chart も survey へ接続し、解説は対象外にする', () => {
    const result = resolveThemeSurveyTaxonomy(catalog, METRICS_REGISTRY);
    expect(result.charts[0].status).toBe('resolved');
    expect(result.charts[0].surveys.map((survey) => survey.id)).toContain(
      'census'
    );
    expect(result.charts[1].status).toBe('not-applicable');
    expect(result.surveys.map((survey) => survey.id)).toEqual(
      expect.arrayContaining(['kakei-chousa', 'census'])
    );
  });

  it('参照のない data chart は missing-lineage で黙って成功しない', () => {
    const broken: ThemeCatalog = {
      ...catalog,
      charts: [
        {
          componentKey: 'broken-kpi',
          componentType: 'kpi-card',
          title: '壊れ',
          componentProps: {},
          sortOrder: 1,
        },
      ],
    };
    expect(
      resolveThemeSurveyTaxonomy(broken, METRICS_REGISTRY).charts[0].status
    ).toBe('missing-lineage');
  });

  it('指標カードを図とは別に監査し、一部だけの解決を成功にしない', () => {
    const withGroups: ThemeCatalog = {
      ...catalog,
      charts: [],
      metricGroups: [
        { key: 'comparison', title: '比較', rankingKeys: ['grilled-eel-consumption-expenditure'], defaultCheckedKeys: ['grilled-eel-consumption-expenditure'] },
        { key: 'partial', title: '一部未解決', rankingKeys: ['grilled-eel-consumption-expenditure', 'unknown-metric'], defaultCheckedKeys: ['grilled-eel-consumption-expenditure'] },
        { key: 'empty', title: '空', rankingKeys: [], defaultCheckedKeys: [] },
      ],
    };
    const result = resolveThemeSurveyTaxonomy(withGroups, METRICS_REGISTRY);
    expect(result.charts).toEqual([]);
    expect(result.metricGroups.map((group) => group.status)).toEqual(['resolved', 'unresolved', 'missing-lineage']);
    expect(result.metricGroups[0].surveys.map((survey) => survey.id)).toContain('kakei-chousa');
    expect(result.metricGroups[1].unresolvedMetricKeys).toEqual(['unknown-metric']);
  });
});

describe('blog chart taxonomy', () => {
  it('複数 rankingKey・nested ref・R2 path を決定的に抽出する', () => {
    const refs = extractBlogChartSourceReferences({
      kind: 'derived',
      rankingKey: 'a + b',
      metricKey: 'metric-e',
      inputs: [
        {
          rankingKey: 'c',
          metricKey: 'metric-f',
          statsDataId: '0000010103',
          cdCat01: '#A03506',
        },
      ],
      source: 'r2:app/ranking/d/values.json',
      comparisonSource: 'r2:app/stats/metric-g/values.json',
    });
    expect(refs.rankingKeys).toEqual([
      'metric-e',
      'metric-f',
      'a',
      'b',
      'c',
      'd',
      'metric-g',
    ]);
    expect(refs.estatReferences).toEqual([
      { statsDataId: '0000010103', cdCat01: '#A03506' },
    ]);
  });

  it('相関・constituents・secondary key・nested params・市区町村 R2 path も再帰的に抽出する', () => {
    const refs = extractBlogChartSourceReferences({
      correlation: {
        base: 'population',
        pair: 'forest-area',
      },
      constituents: {
        numerator: 'total-population',
        denominator: 'habitable-area',
      },
      layers: [{ secondaryRankingKey: 'aging-rate' }],
      request: {
        params: {
          statsDataId: '0000010103',
          cdCat01: '#A03506',
        },
      },
      citySource: 'r2:app/ranking/population-city-13/values.json',
    });
    expect(refs.rankingKeys).toEqual([
      'aging-rate',
      'population',
      'forest-area',
      'total-population',
      'habitable-area',
      'population-city-13',
    ]);
    expect(refs.estatReferences).toEqual([
      { statsDataId: '0000010103', cdCat01: '#A03506' },
    ]);
  });

  it('手動取得の統計 chart は surveyId 直書きなしで原典名から調査へ接続する', () => {
    const result = resolveBlogChartSurveyTaxonomy(
      {
        kind: 'manual',
        sourceName: '過去の気象データ',
        source: 'https://www.data.jma.go.jp/obd/stats/etrn/index.php',
      },
      METRICS_REGISTRY
    );
    expect(result.status).toBe('resolved');
    expect(result.references.sourceNames).toEqual(['過去の気象データ']);
    expect(result.surveys.map((survey) => survey.id)).toEqual([
      'weather-statistics',
    ]);
  });

  it('辞書に無い原典名は unresolved、原典名なしの既存 manual は対象外を維持する', () => {
    expect(
      resolveBlogChartSurveyTaxonomy(
        {
          kind: 'manual',
          sourceName: '不明な資料源',
          source: 'https://example.com',
        },
        METRICS_REGISTRY
      ).status
    ).toBe('unresolved');
    expect(
      resolveBlogChartSurveyTaxonomy(
        { kind: 'manual', source: 'https://example.com' },
        METRICS_REGISTRY
      ).status
    ).toBe('not-applicable');
  });

  it('ranking source を survey へ接続する', () => {
    const result = resolveBlogChartSurveyTaxonomy(
      { kind: 'ranking', rankingKey: 'grilled-eel-consumption-expenditure' },
      METRICS_REGISTRY
    );
    expect(result.status).toBe('resolved');
    expect(result.surveys.map((survey) => survey.id)).toEqual(['kakei-chousa']);
  });

  it('metric source を survey へ接続する', () => {
    const result = resolveBlogChartSurveyTaxonomy(
      {
        kind: 'metric',
        metricKey: 'volunteer-activity-international-cooperation-15plus',
        source:
          'r2:app/stats/volunteer-activity-international-cooperation-15plus/values.json',
      },
      METRICS_REGISTRY
    );
    expect(result.status).toBe('resolved');
    expect(result.surveys.map((survey) => survey.id)).toEqual([
      'social-life-basic-survey',
    ]);
  });

  it('metric 自体が理由付き対象外なら chart も not-applicable にする', () => {
    const registry = {
      'administrative-report': {
    visualization: { domain: { mode: 'extent' }, colorScheme: 'interpolateBlues', colorSchemeType: 'sequential',  trendDomain: { mode: 'extent', padding: 0.08 }, comparisonDomain: { mode: 'extent', padding: 0.05 } },
        key: 'administrative-report',
        title: '行政業務報告',
        unit: '件',
        category: 'population',
        source: {
          kind: 'external',
          fetcherKey: 'manual',
          config: {},
          displayName: '行政業務報告',
        },
        entities: ['prefecture'],
        years: 'all',
        surveyScope: 'not-applicable',
        surveyScopeReason:
          '行政業務の登録を集計した値で、統計調査を原典としないため',
      },
    } as MetricRegistry;
    const result = resolveBlogChartSurveyTaxonomy(
      { kind: 'ranking', rankingKey: 'administrative-report' },
      registry
    );
    expect(result.status).toBe('not-applicable');
    expect(result.surveys).toEqual([]);
    expect(result.unresolvedMetricKeys).toEqual([]);
  });

  it('統計調査を原典としないGIS派生は理由付き契約だけを対象外にする', () => {
    const explicit = resolveBlogChartSurveyTaxonomy(
      {
        kind: 'derived',
        source: 'r2:app/gis/medical-facilities.json',
        surveyScope: 'not-applicable',
        surveyScopeReason:
          '国土数値情報のGISデータセットを空間集計した値で、統計調査を原典としないため',
      },
      METRICS_REGISTRY
    );
    expect(explicit.status).toBe('not-applicable');

    const missingReason = resolveBlogChartSurveyTaxonomy(
      {
        kind: 'derived',
        source: 'r2:app/gis/medical-facilities.json',
        surveyScope: 'not-applicable',
      },
      METRICS_REGISTRY
    );
    expect(missingReason.status).toBe('missing-lineage');
  });

  it('指標が対象外と宣言していれば、辞書に無い原典名が添えてあっても対象外にする', () => {
    const metricKey = Object.keys(METRICS_REGISTRY).find((key) => METRICS_REGISTRY[key].surveyScope === 'not-applicable')!;
    const chart = { kind: 'ranking', sourceName: '辞書に無い行政資料' };
    expect(resolveBlogChartSurveyTaxonomy({ ...chart, metricKey }, METRICS_REGISTRY).status).toBe('not-applicable');
    expect(resolveBlogChartSurveyTaxonomy({ ...chart, metricKey: [metricKey, 'no-such-metric'] }, METRICS_REGISTRY).status).toBe('unresolved');
  });

  it('displaySources が名指しした調査へ接続し、master に無い名前は解決にしない', () => {
    const ids = (displaySources: unknown[]) =>
      resolveBlogChartSurveyTaxonomy({ kind: 'derived', displaySources }, METRICS_REGISTRY).surveys.map((survey) => survey.id);
    expect(ids([{ label: '国勢調査（2020年）', surveyId: 'census' }])).toEqual(['census']);
    expect(ids([{ label: '住民基本台帳人口移動報告' }])).toEqual(['resident-registry-migration-report']);
    expect(resolveBlogChartSurveyTaxonomy({ kind: 'derived', displaySources: [{ label: '架空の調査' }] }, METRICS_REGISTRY).status).toBe('missing-lineage');
  });

  it('パスにまとめて書いた指標を registry の指標へ開き、該当が無ければ解決にしない', () => {
    const resolve = (source: string) => resolveBlogChartSurveyTaxonomy({ kind: 'derived', source }, METRICS_REGISTRY);
    expect(resolve('r2:app/municipalities/ranking/{total-population,no-such-metric}/values.json').status).toBe('resolved');
    expect(resolve('r2:app/municipalities/ranking/total-population/values.json').status).toBe('resolved');
    expect(resolve('r2: app/municipalities/ranking/*-annual-income/values.json').status).toBe('missing-lineage');
  });

  it('authored は survey 対象外、欠落 manifest は missing-lineage', () => {
    expect(
      resolveBlogChartSurveyTaxonomy({ kind: 'authored' }, METRICS_REGISTRY)
        .status
    ).toBe('not-applicable');
    expect(
      resolveBlogChartSurveyTaxonomy(null, {} as MetricRegistry).status
    ).toBe('missing-lineage');
  });

  it('図の出典の statsDataIds (複数形) も統計表の参照として読む', () => {
    const references = extractBlogChartSourceReferences({
      kind: 'derived',
      statsDataIds: ['0004023605', '0004023606'],
    });
    expect(references.statsDataIds).toEqual(['0004023605', '0004023606']);
  });
});
