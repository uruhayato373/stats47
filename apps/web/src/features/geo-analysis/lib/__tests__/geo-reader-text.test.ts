// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { GEO_ANALYSES, GEO_LAYERS } from '@stats47/data-configs/geo';
import { SNOW_DESIGNATION_SOURCE } from '@stats47/data-configs/theme-catalog';
import { LANDSLIDE_EXPOSURE_DEFINITION } from '@stats47/gis';
import { describe, expect, it } from 'vitest';

import { GEO_CROSS_ANALYSIS_CONFIGS, toGeoReaderTerms } from '../geo-cross-analysis';
import { geoMapLegends } from '../geo-map-legend';
import { GEO_MAP_COLORS } from '../geo-map.palette';
import { findGeoSourceCombinedView } from '../geo-source-initial-asset';
import { readableGeoSourceAssetLabel, withReadableGeoSourceLabels } from '../geo-source-label';

/** 読者に意味が通らない語。原典の番号・列名は、読める名前の後ろの括弧の中だけに置ける */
const INTERNAL_TERMS =
  /SHICODE|MESH_ID|PTN_2020|[A-Z]\d{2}-\d{2}|m(?:250|500|1000)r6|KSJ|artifact|manifest|snapshot|lineage|coverage|aggregate|\bnull\b|\bSHA|\bbytes\b|\bmask\b|6bit|保存則|GeoAI|\.(?:topo|geo)json/i;

const outsideParentheses = (text: string) => text.replace(/（[^（）]*）/g, '');
const findInternal = (texts: readonly string[]) =>
  texts.filter((text) => INTERNAL_TERMS.test(outsideParentheses(text)));

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

describe('Geo の読者向けの文に内部の用語を出さない', () => {
  it('分析の説明・レイヤー名・単体の地図の説明', () => {
    const texts = [
      ...Object.values(GEO_CROSS_ANALYSIS_CONFIGS).flatMap((config) =>
        strings({ ...config, hazardMapUrl: undefined })
      ),
      ...GEO_ANALYSES.flatMap((analysis) => [
        analysis.title,
        analysis.question,
        ...analysis.sourceLayers.map((layer) => layer.label),
        ...analysis.spatialOperations.map(toGeoReaderTerms),
        ...analysis.caveats.map(toGeoReaderTerms),
      ]),
      ...GEO_LAYERS.flatMap((layer) => [layer.name, layer.reading, layer.limitation]),
    ];
    expect(texts.length).toBeGreaterThan(100);
    expect(findInternal(texts)).toEqual([]);
  });

  it('台帳と R2 に焼き込まれた計算方法の文は、表示の変換を通すと読める語になる', () => {
    const raw = [
      ...LANDSLIDE_EXPOSURE_DEFINITION.method,
      ...LANDSLIDE_EXPOSURE_DEFINITION.metrics.map((metric) => metric.description),
      ...LANDSLIDE_EXPOSURE_DEFINITION.caveats,
      ...SNOW_DESIGNATION_SOURCE.notes,
      // R2 の manifest の工程の文 (2026-12-17 に公開中の値)
      '地点座標を同じ県の人口メッシュ境界[西,東)×[南,北)へ接続し、未接続をnullとして保持',
      'PTN_2020を原典小数4桁整数としMESH_ID/SHICODEを保持。ゼロ行は件数検算へ保持。',
      '2020年・2050年人口とメッシュ境界を県別表示artifactへ変換',
      '2施設群と2人口年をそれぞれ独立集計し人口保存則を照合',
    ];
    expect(findInternal(raw).length).toBeGreaterThan(5);
    expect(findInternal(raw.map(toGeoReaderTerms))).toEqual([]);
  });

  it('原典の番号は消さず、読める名前の後ろの括弧に残す', () => {
    expect(toGeoReaderTerms('京都府のA33-25は商用利用不可')).toBe(
      '京都府の土砂災害警戒区域データ（A33-25）は商用利用不可'
    );
    expect(toGeoReaderTerms('P05-22分類1〜3。')).toBe('公共施設データ（P05-22）の分類1〜3。');
    expect(toGeoReaderTerms('人口は原典SHICODE、')).toBe('人口は原典の市区町村コード（SHICODE）、');
  });

  it('画面の部品に直接書いた日本語の文へ、内部の用語を混ぜない', () => {
    const src = path.resolve(import.meta.dirname, '../../../..');
    const files = ['app/geo', 'features/geo-analysis/components', 'features/geo-map/components'].flatMap((dir) =>
      readdirSync(path.join(src, dir), { recursive: true, encoding: 'utf8' })
        .filter((file) => file.endsWith('.tsx') && !file.includes('__tests__'))
        .map((file) => path.join(dir, file))
    );
    expect(files.length).toBeGreaterThan(30);
    const japanese = '[\\u3040-\\u30ff\\u3400-\\u9fff]';
    const term = '(?:途中|派生|検算|入力)?(?:artifact|manifest|snapshot|lineage|coverage|aggregate|SHICODE|GeoAI|A33-25)';
    const mixed = new RegExp(`${japanese} ?${term}|${term} ?${japanese}`, 'i');
    const hits = files.flatMap((file) =>
      readFileSync(path.join(src, file), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|\s)\/\/.*$/gm, '')
        .split('\n')
        .filter((line) => mixed.test(line))
        .map((line) => `${file}: ${line.trim()}`)
    );
    expect(hits).toEqual([]);
  });
});

describe('地図の色見本', () => {
  it('どの分析も人口と重なりの表示に色見本を持ち、色の名前を文章で並べない', () => {
    for (const config of Object.values(GEO_CROSS_ANALYSIS_CONFIGS)) {
      for (const stage of ['population', 'overlap'] as const) {
        const legends = geoMapLegends(config.slug, stage);
        expect(legends.length).toBeGreaterThan(0);
        for (const { items } of legends) {
          expect(items.length).toBeGreaterThan(1);
          expect(new Set(items.map((item) => item.color)).size).toBe(items.length);
        }
      }
      expect(config.overlapLegend).not.toMatch(/[青赤緑橙紫灰白]＝/);
    }
  });

  it('住宅地点の点の色と背景の色を、地図が塗る色で示す', () => {
    const [points, background] = geoMapLegends('population-land-price', 'overlap');
    expect(points.items.map((item) => item.color).sort()).toEqual(
      Object.values(GEO_MAP_COLORS.landPriceCategory).sort()
    );
    expect(background.items.map((item) => item.color).sort()).toEqual(
      Object.values(GEO_MAP_COLORS.populationChange).sort()
    );
  });
});

describe('配布区画の名前', () => {
  it.each([
    ['SYUTO-tky/A03-03_SYUTO-g_ThreeMajorMetroPlanArea.topojson', '首都圏'],
    ['13/data.topojson', '東京都'],
    ['23/data-002.topojson', '愛知県・分割2'],
    ['5339-jgd2011/data-001.topojson', '1次メッシュ 5339・分割1'],
    ['3036.topojson', '1次メッシュ 3036'],
    ['national/data.topojson', '全国'],
    ['A38-20_2.13.topojson', '東京都・二次医療圏'],
    ['N03-20250101.13.topojson', '東京都・市区町村の境界'],
    ['N03-20250101_prefecture.13.topojson', '東京都・都道府県の境界'],
    ['01_10/data-003.topojson', '北海道・洪水予報河川・水位周知河川・分割3'],
    ['13_20/data-001.topojson', '東京都・その他の河川・分割1'],
    ['83_10/data-218.topojson', '関東地方整備局・洪水予報河川・水位周知河川・分割218'],
    ['99_10/data-001.topojson', '配布区画 99_10・分割1'],
  ])('%s は「%s」と出す', (suffix, label) => {
    expect(readableGeoSourceAssetLabel(suffix)).toBe(label);
  });

  it('ファイル名が入った名前だけを直し、生成時の読める名前は残す', () => {
    const item = withReadableGeoSourceLabels({
      dataId: 'A03',
      version: '03',
      sourceUrl: 'https://nlftp.mlit.go.jp/',
      assets: [
        {
          key: 'gis/mlit-ksj/A03/03/CHUBU-tky/A03-03_CHUBU-g_ThreeMajorMetroPlanArea.topojson',
          label: '配布区画 CHUBU-tky/A03-03_CHUBU-g_ThreeMajorMetroPlanArea.topojson',
          bytes: 1,
        },
        { key: 'gis/mlit-ksj/A03/03/x.geojson', label: '1次メッシュ 3927・表示分割1', bytes: 1 },
      ],
    });
    expect(item.assets.map((asset) => asset.label)).toEqual(['中部圏', '1次メッシュ 3927・表示分割1']);
  });

  it('三大都市圏は 1 つの圏ではなく 3 つをまとめて最初に開く', () => {
    expect(findGeoSourceCombinedView('A03')?.label).toBe('三大都市圏すべて（首都圏・中部圏・近畿圏）');
    expect(findGeoSourceCombinedView('N03')).toBeNull();
  });
});
