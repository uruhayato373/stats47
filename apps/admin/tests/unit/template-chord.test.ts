import { describe, expect, it } from 'vitest';
import { assertMinimalChartCopy } from '@stats47/ops/media/image-copy.mjs';
import { rankingChartFromArticleData } from '../../lib/type-chart-input';
import { fetchPrefectures } from '@stats47/area';
import { findTemplateFontFloorDefects } from '@stats47/svg-builder/lint/svg-lint.mjs';
import { CHART_THEMES, TEMPLATE_MIN_FONT_SIZE } from '../../../remotion/src/features/data-cards/chart-theme';
import { prefectureChordNodes, regionChordNodes, renderChordChart, type MigrationPair } from '@/lib/template-chord';
import { renderTileMapChart } from '@/lib/template-ranking-tile-map';

const code = (i: number) => `${String(i + 1).padStart(2, '0')}000`;
const pairs: MigrationPair[] = Array.from({ length: 47 }, (_, a) => Array.from({ length: 47 }, (_, b) => ({ fromPrefCode: code(a), toPrefCode: code(b), inflow: a === b ? 0 : (a + 1) * 10 + b })))
  .flat().filter((p) => p.fromPrefCode !== p.toPrefCode);
const head = { title: '人の移動', meta: '2025年 · 単位：人', source: '住民基本台帳人口移動報告' };
const names = fetchPrefectures().map((prefecture) => prefecture.prefName);

describe('コード図の型', () => {
  it('地方別は地方をまたぐ移動だけを足し、合計が県別の該当分と一致する', () => {
    const { nodes, matrix } = regionChordNodes(pairs);
    expect(nodes).toHaveLength(7);
    const hokkaidoToOkinawa = pairs.find((p) => p.fromPrefCode === '01000' && p.toPrefCode === '47000')!;
    expect(matrix[0][6]).toBeGreaterThanOrEqual(hokkaidoToOkinawa.inflow);
    matrix.forEach((row, i) => expect(row[i]).toBe(0));
  });
  it('県別は移動の向きを保ち、from の行が to の列に入る', () => {
    const { nodes, matrix } = prefectureChordNodes(pairs, names);
    expect(nodes).toHaveLength(47);
    expect(matrix[0][12]).toBe(22);
    expect(matrix[12][0]).toBe(130);
  });
  it.each([['地方別', regionChordNodes(pairs)], ['都道府県別', prefectureChordNodes(pairs, names)]] as const)('%s を明暗の両方で描き、画像の決まりを守る', (_, data) => {
    for (const theme of [CHART_THEMES.light, CHART_THEMES.dark]) {
      const svg = renderChordChart({ ...head, ...data }, theme);
      expect(svg).toContain('data-image-template="chord"');
      expect(svg).toContain(`data-theme="${theme.name}"`);
      for (const node of data.nodes) expect(svg).toContain(`>${node.label}</text>`);
      expect(() => assertMinimalChartCopy(svg)).not.toThrow();
    }
  });
  // CHART-AXIS-READABILITY-01: 県別の名前は 23 で描かれ、型の文字の下限 30 を下回っていた
  it.each([['地方別', regionChordNodes(pairs)], ['都道府県別', prefectureChordNodes(pairs, names)]] as const)('%s の文字は型の下限を下回らない', (_, data) => {
    for (const theme of [CHART_THEMES.light, CHART_THEMES.dark]) {
      const svg = renderChordChart({ ...head, ...data }, theme);
      const sizes = [...svg.matchAll(/<text\b[^>]*\bfont-size="([\d.]+)"/g)].map((m) => Number(m[1]));
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(TEMPLATE_MIN_FONT_SIZE);
      expect(findTemplateFontFloorDefects(svg)).toEqual([]);
    }
  });
  it('行列と項目の数が違えば描かない', () => {
    expect(() => renderChordChart({ ...head, nodes: [{ label: 'a', color: '#000000' }], matrix: [[0, 1], [1, 0]] })).toThrow();
  });
  it('負の移動量を受け取らない', () => {
    expect(() => regionChordNodes([{ fromPrefCode: '01000', toPrefCode: '02000', inflow: -1 }])).toThrow();
  });
});

describe('基準の県のあるタイル地図', () => {
  const article = (rankingKey: string) => ({
    title: '大阪府と各県の人口移動', subtitle: '2025年', year: '2025', unit: '人', source: '住民基本台帳人口移動報告', rankingKey, scheme: 'RdBu',
    data: names.filter((n) => n !== '大阪府').map((name, i) => ({ areaName: name, value: i - 20 })),
  });
  const opts = { allowBaseArea: true, prefCodeOf: (n: string) => String(names.indexOf(n) + 1).padStart(2, '0'), prefNameOf: (c: string) => names[Number(c) - 1] };
  it('移動の 46 県は欠けた県を基準にし、そのタイルへ値でなく「基準」と書く', () => {
    const chart = rankingChartFromArticleData(article('population-migration-inter-prefecture'), opts);
    if ('skip' in chart) throw Error(chart.skip);
    expect(chart.baseAreaCode).toBe('27000');
    expect(renderTileMapChart(chart)).toContain('基準');
  });
  it('移動でない指標の 46 県は欠測のままで、基準の県にしない', () => {
    expect(rankingChartFromArticleData(article('other-metric'), opts)).toHaveProperty('skip');
  });
  it('家計調査の品目は subtitle が無くても、図の注記に県庁所在市の値であることを残す', () => {
    const full = { ...article('natto-consumption-expenditure'), data: names.map((name, i) => ({ areaName: name, value: i + 1 })) };
    const kakei = { source: { kind: 'kakei-chousa' } };
    expect(rankingChartFromArticleData(full, { ...opts, metric: { title: '納豆消費支出額', ...kakei } })).toMatchObject({ note: '県庁所在市' });
    expect(rankingChartFromArticleData(full, { ...opts, metric: { title: 'ぎょうざ消費支出額', subtitle: '冷凍品を除く', ...kakei } })).toMatchObject({ note: '冷凍品を除く・県庁所在市' });
    // 県全体の値の指標は、これまでどおり subtitle だけを注記にする
    expect(rankingChartFromArticleData(full, { ...opts, metric: { title: '総人口' } })).toMatchObject({ note: undefined });
    expect(rankingChartFromArticleData(full, { ...opts, metric: { title: '消費支出', subtitle: '都道府県庁所在市の二人以上世帯の1世帯当たり年間消費支出総額' } }))
      .toMatchObject({ note: '都道府県庁所在市の二人以上世帯の1世帯当たり年間消費支出総額' });
  });
  it('allowBaseArea が無ければ棒の経路は 46 県を 47 県にしない', () => {
    expect(rankingChartFromArticleData(article('population-migration-inter-prefecture'), { ...opts, allowBaseArea: false })).toHaveProperty('skip');
  });
});
