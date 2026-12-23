// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { readJapanSeries, readStatsValues } = vi.hoisted(() => ({
  readJapanSeries: vi.fn(),
  readStatsValues: vi.fn(),
}));

vi.mock('@stats47/stats-r2/readers', () => ({
  readJapanSeries: (...args: unknown[]) => readJapanSeries(...args),
  readStatsValues: (...args: unknown[]) => readStatsValues(...args),
}));

import { fetchEstatData, fetchEstatDataAllAreas, fetchEstatDataWithCategories } from '../fetchEstatData';

const params = { statsDataId: '0000010101', cdCat01: 'A1101' };

describe('legacy stat params — MetricConfigから正典R2へ解決', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    readStatsValues.mockResolvedValue({
      metricKey: 'total-population',
      entityKind: 'prefecture',
      rows: [
        {
          areaCode: '13000',
          areaName: '東京都',
          yearCode: '2024',
          yearName: '2024年',
          value: 14,
          unit: '人',
        },
        {
          areaCode: '28000',
          areaName: '兵庫県',
          yearCode: '2024',
          yearName: '2024年',
          value: 5,
          unit: '人',
        },
      ],
      meta: {
        rowCount: 2,
        yearRange: ['2024', '2024'],
        areaCount: 2,
        generatedAt: 'fixture',
      },
    });
    readJapanSeries.mockResolvedValue({
      rows: [{ yearCode: '2024', yearName: '2024年', value: 124, unit: '人' }],
    });
  });

  it('生parameterをtotal-populationへ一意に解決し、指定県だけを返す', async () => {
    const result = await fetchEstatData('28000', params);
    expect(readStatsValues).toHaveBeenCalledWith(
      'total-population',
      'prefecture'
    );
    expect(readJapanSeries).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      data: [{ areaCode: '28000', value: 5, metricKey: 'total-population' }],
    });
  });

  // 2026-10-30: 全国を指定すると全国の系列を読まず 0 件になり、ランキングの全国の推移のカード (19 ページ) が空だった
  it('全国 (00000) を指定すると日本系列を読み、全国の行だけを返す', async () => {
    const result = await fetchEstatData('00000', params);
    expect(readJapanSeries).toHaveBeenCalledWith('total-population');
    expect(result).toMatchObject({
      data: [{ areaCode: '00000', areaName: '全国', value: 124, metricKey: 'total-population' }],
    });
    expect('data' in result ? result.data : []).toHaveLength(1);
  });

  it('全地域取得はR2の47県系列と利用可能な日本系列を結合する', async () => {
    const result = await fetchEstatDataAllAreas(params);
    expect(readJapanSeries).toHaveBeenCalledWith('total-population');
    expect(
      'data' in result ? result.data.map((row) => row.areaCode) : []
    ).toEqual(['13000', '28000', '00000']);
  });

  // 2026-12-23: 未婚者割合の出典を差し替えたら旧パラメータから引けなくなり、人口の比較ページが 500 になった
  it.each([
    ['#A0410401', 'unmarried-ratio-male-25-29'],
    ['#A0410501', 'unmarried-ratio-male-30-34'],
    ['#A0410502', 'unmarried-ratio-female-30-34'],
    ['#A0410802', 'unmarried-ratio-female-45-49'],
  ])('出典を差し替えた未婚者割合も旧パラメータ %s から引ける', async (cdCat01, metricKey) => {
    const result = await fetchEstatData('28000', { statsDataId: '0000010201', cdCat01 });
    expect(readStatsValues).toHaveBeenCalledWith(metricKey, 'prefecture');
    expect(result).toMatchObject({ data: [{ areaCode: '28000', metricKey }] });
  });

  it('MetricConfigへ解決できないparameterは外部APIへfallbackしない', async () => {
    const result = await fetchEstatData('28000', {
      statsDataId: 'unknown',
      cdCat01: 'X',
    });
    expect(result).toEqual({ error: 'データが見つかりません' });
    expect(readStatsValues).not.toHaveBeenCalled();
  });
});

describe('地域の比較ページの図の定義', () => {
  // 2026-12-23: 指標の出典の変更や停止のあとも古い番号の図が残り、20 か所がエラー表示になっていた
  it('e-Stat の番号で指定した図は、すべて登録済みの指標から引ける', async () => {
    const dir = path.resolve(__dirname, '../../../../../scripts/data/page-components/area-category');
    const unresolved: string[] = [];
    for (const file of fs.readdirSync(dir)) {
      const components = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as {
        componentKey: string;
        componentProps: Record<string, unknown>;
      }[];
      for (const { componentKey, componentProps } of components) {
        const requests = ['estatParams', 'columnParams', 'lineParams']
          .flatMap((name) => componentProps[name] ?? []) as { statsDataId: string; cdCat01?: string }[];
        for (const request of requests) {
          readStatsValues.mockClear();
          await fetchEstatData('13000', request);
          if (readStatsValues.mock.calls.length === 0) unresolved.push(`${file} ${componentKey} ${request.cdCat01}`);
        }
      }
    }
    expect(unresolved).toEqual([]);
  });
});

describe('fetchEstatDataWithCategories — 分類コードで突き合わせる部品向け', () => {
  it('返す行の metricKey を要求した分類コードにする (attribute-matrix / sunburst / treemap が分類コードで引く)', async () => {
    const result = await fetchEstatDataWithCategories('28000', '0000010101', ['A1101']);
    expect('data' in result ? result.data.map((row) => row.metricKey) : []).toEqual(['A1101']);
  });
});
