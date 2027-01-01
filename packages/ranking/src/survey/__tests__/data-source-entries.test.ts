import { describe, expect, it } from 'vitest';

import { METRICS_REGISTRY, buildRecipe, mergeDataSourceEntries } from '@stats47/data-configs';
import { getReferenceDataSource } from '@stats47/data-configs/data-source';
import { provenanceCat01, resolveProvenanceByParams } from '@stats47/data-configs/provenance';
import referenceSources from '../../../../../data/provenance/reference-sources/sources.json';
import surveysMaster from '../../../../../data/surveys/master/surveys.json';

import {
  extractGeoAnalysisSlugs,
  resolveBlogChartDataSources,
  resolveGeoItemDataSources,
  resolveMetricDataSources,
  resolveRankingItemDataSources,
} from '../data-source-entries';

const ESTAT = 'https://www.e-stat.go.jp/dbview?sid=';

describe('resolveBlogChartDataSources', () => {
  it('e-Stat の一次統計は調査の行に統計表 (statsName) を付け、同じ調査の表を 1 行にまとめる', () => {
    const amount = { kind: 'estat', statsDataId: '0003343671', statsName: '家計調査 月次 (金額)' };
    const quantity = { kind: 'estat', statsDataId: '0003343670', statsName: '家計調査 月次 (数量)' };
    const entries = mergeDataSourceEntries([
      ...resolveBlogChartDataSources(amount, METRICS_REGISTRY),
      ...resolveBlogChartDataSources(quantity, METRICS_REGISTRY),
    ]);

    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      surveyId: 'kakei-chousa',
      organization: '総務省統計局',
      tables: [
        { label: '家計調査 月次 (金額)', url: `${ESTAT}0003343671` },
        { label: '家計調査 月次 (数量)', url: `${ESTAT}0003343670` },
      ],
    });
  });

  it('SSDS は「社会・人口統計体系」の行に統計表を付け、原典調査は表なしの行にする', () => {
    const entries = resolveBlogChartDataSources(
      { kind: 'ranking', rankingKey: 'total-population', year: '2024' },
      METRICS_REGISTRY
    );

    expect(entries[0]).toMatchObject({
      label: '社会・人口統計体系',
      tables: [{ url: `${ESTAT}0000010101` }],
    });
    expect(entries[0].surveyId).toBeUndefined();
    const originals = entries.slice(1);
    expect(originals.length).toBeGreaterThan(0);
    expect(originals.every((entry) => entry.surveyId && entry.tables.length === 0)).toBe(true);
  });

  it('displaySources があれば他の参照より優先し、surveyId は調査マスタの名前・機関へ解決する', () => {
    const entries = resolveBlogChartDataSources(
      {
        kind: 'manual',
        sourceName: '別の出典',
        displaySources: [
          { label: '賃金構造基本統計調査', surveyId: 'wage-structure-survey' },
          { label: '国土地理院『電子国土基本図（地名情報）』', license: 'PDL1.0' },
        ],
      },
      METRICS_REGISTRY
    );

    expect(entries).toEqual([
      expect.objectContaining({ surveyId: 'wage-structure-survey', organization: '厚生労働省' }),
      { label: '国土地理院『電子国土基本図（地名情報）』', tables: [], license: 'PDL1.0' },
    ]);
  });

  it('調査対象外の図でも、出典名と URL があれば出所として表示する', () => {
    const entries = resolveBlogChartDataSources(
      {
        kind: 'manual',
        surveyScope: 'not-applicable',
        surveyScopeReason: '事業計画認定情報の件数で統計調査ではない',
        sourceName: '再生可能エネルギー 事業計画認定情報',
        url: 'https://www.fit-portal.go.jp/',
      },
      METRICS_REGISTRY
    );

    expect(entries).toEqual([
      expect.objectContaining({
        label: '再生可能エネルギー 事業計画認定情報',
        url: 'https://www.fit-portal.go.jp/',
      }),
    ]);
  });

  it('記事の本文由来の図 (authored) と壊れた入力は出典を作らない', () => {
    expect(resolveBlogChartDataSources({ kind: 'authored', statsDataId: '0003343671' }, METRICS_REGISTRY)).toEqual([]);
    expect(resolveBlogChartDataSources(null, METRICS_REGISTRY)).toEqual([]);
  });
});

describe('resolveMetricDataSources', () => {
  it('年別の補助出典も全件、統計表IDからJSON辞書で原典調査へ解決できる', () => {
    const supplements = Object.values(METRICS_REGISTRY).flatMap((metric) =>
      (metric.supplementalSources ?? []).map(({ source }) => ({ key: metric.key, source })),
    );
    expect(supplements.length).toBeGreaterThan(0);
    for (const { key, source } of supplements) {
      if (source.kind !== 'estat') continue;
      const surveys = resolveProvenanceByParams(source.statsDataId, provenanceCat01(source));
      expect(surveys.length, `${key}: ${source.statsDataId}`).toBeGreaterThan(0);
      for (const survey of surveys) {
        expect(surveysMaster.some(({ id }) => id === survey.id), `${key}: ${survey.id}`).toBe(true);
      }
    }
  });

  // 未婚者割合は社会・人口統計体系の率をやめ、実数から作る (分母に配偶関係の不詳が残り、東京都が 1 位から 46 位へ落ちていた。2026-12-22)
  it('率を cat01 の実数から作る指標も、分子の項目で原典の国勢調査へ解決する', () => {
    const metric = METRICS_REGISTRY['unmarried-ratio-male-30-34'];
    if (metric.source.kind !== 'estat') throw new Error('estat 指標ではない');
    expect(metric.source.cdCat01).toBeUndefined();
    expect(resolveMetricDataSources(metric, METRICS_REGISTRY).some(({ label }) => label.includes('国勢調査'))).toBe(true);
    // 県は 3 回とも補完から、市区町村は主出典 (2025 年) と過去の 2 回から作る
    const yearsOf = (entity: 'prefecture' | 'city') =>
      metric.supplementalSources?.filter(({ entities }) => entities?.includes(entity)).flatMap(({ years }) => years).sort();
    expect(yearsOf('prefecture')).toEqual([2015, 2020, 2025]);
    expect(yearsOf('city')).toEqual([2015, 2020]);
  });

  it('calculated 指標は分子・分母の出典をたどって統合する', () => {
    const calculated = Object.values(METRICS_REGISTRY).find(
      (metric) => metric.source.kind === 'calculated'
    );
    if (!calculated) return;
    const entries = resolveMetricDataSources(calculated, METRICS_REGISTRY);
    expect(entries.length).toBeGreaterThan(0);
  });
});

describe('resolveRankingItemDataSources', () => {
  it.each([
    ['annual-sunshine-duration', ['weather-statistics']],
    ['total-population', ['census', 'population-estimates']],
  ] as const)('%s は配信レシピのIDからJSONの原典・編成統計に解決する', (key, surveyIds) => {
    const entries = resolveRankingItemDataSources({
      sourceConfig: { recipe: buildRecipe(METRICS_REGISTRY[key]) },
    });
    expect(entries[0]).toMatchObject({
      label: referenceSources.ssds.name,
      organization: referenceSources.ssds.organization,
      url: referenceSources.ssds.url,
    });
    expect(entries.flatMap((entry) => entry.surveyId ? [entry.surveyId] : []).sort()).toEqual([...surveyIds].sort());
    for (const surveyId of surveyIds) {
      const master = surveysMaster.find((survey) => survey.id === surveyId)!;
      expect(entries.find((entry) => entry.surveyId === surveyId)).toMatchObject({
        label: master.name, organization: master.organization,
      });
    }
  });

  it('地図出典はJSON台帳から解決し、統計調査のリンクを作らない', () => {
    const source = getReferenceDataSource('codh-historical-boundaries');
    const master = referenceSources['codh-historical-boundaries'];
    expect(source).toEqual({ label: master.name, url: master.url, note: master.note, tables: [] });
    expect(source.surveyId).toBeUndefined();
  });

  it('統計表 ID が無い item は焼き込み済みの source と原典調査から作る', () => {
    const entries = resolveRankingItemDataSources({
      sourceConfig: { recipe: buildRecipe(METRICS_REGISTRY['fishing-port-count-ksj']), source: { name: '国土数値情報', url: 'https://nlftp.mlit.go.jp/ksj/' } },
      attribution: { compilation: null, originalSurveys: [{ id: 'mlit-ksj', name: '国土数値情報' }] },
    });
    expect(entries).toEqual([
      expect.objectContaining({
        surveyId: 'mlit-ksj',
        tables: [{ label: '国土数値情報', url: 'https://nlftp.mlit.go.jp/ksj/' }],
      }),
    ]);
  });

  it('統計表 ID がある item は e-Stat の統計表を指す', () => {
    const entries = resolveRankingItemDataSources({
      sourceConfig: { recipe: buildRecipe(METRICS_REGISTRY['total-population']) },
    });
    expect(entries[0].tables).toEqual([{ label: '統計表', url: `${ESTAT}0000010101` }]);
  });

  it('一部の年を補助の出典から取る指標は、その表を年付きで並べる (主の出典だけにしない)', () => {
    const entries = resolveRankingItemDataSources({
      sourceConfig: { recipe: buildRecipe(METRICS_REGISTRY['ratio-65-plus']) },
    });
    const tables = entries.flatMap((entry) => entry.tables);
    expect(tables).toContainEqual({ label: '統計表（2025年の値）', url: `${ESTAT}0004065933` });
    expect(tables.some((table) => table.url === `${ESTAT}0000010201`)).toBe(true);
  });
});

describe('geo item の出典', () => {
  it('source.json が参照する geo 分析 slug を抽出し、item の sources をライセンス付きの行にする', () => {
    expect(
      extractGeoAnalysisSlugs({ source: 'r2:app/geo/population-flood-risk/item.json', inputs: [{ key: 'app/geo/population-flood-risk/manifest.json' }] })
    ).toEqual(['population-flood-risk']);
    expect(
      resolveGeoItemDataSources({
        item: {
          sources: [
            { name: '国土交通省『洪水浸水想定区域』', url: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31b-2025.html', license: 'CC BY 4.0' },
          ],
        },
      })
    ).toEqual([
      {
        label: '国土交通省『洪水浸水想定区域』',
        url: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A31b-2025.html',
        tables: [],
        license: 'CC BY 4.0',
      },
    ]);
  });
});
