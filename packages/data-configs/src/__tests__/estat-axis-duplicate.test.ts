import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchEstatData } from '../ingest/estat-fetch';

vi.mock('../../scripts/lib/estat-table-reader.js', () => ({
  readSnapshot: async () => null,
  assertLiveEstatAllowed: () => undefined,
}));

const respond = (values: Array<Record<string, string>>) =>
  vi.fn(async () =>
    new Response(
      JSON.stringify({
        GET_STATS_DATA: {
          RESULT: { STATUS: 0 },
          STATISTICAL_DATA: {
            RESULT_INF: { TOTAL_NUMBER: values.length, FROM_NUMBER: 1, TO_NUMBER: values.length },
            TABLE_INF: {},
            DATA_INF: { VALUE: values },
          },
        },
      }),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )
  );

const source = {
  kind: 'estat',
  statsDataId: '0000000001',
  axisSum: { axis: 'cat01', codes: ['100'] },
} as Parameters<typeof fetchEstatData>[1];

const row = (value: string, sex: string) => ({
  '@area': '13000',
  '@time': '2024000000',
  '@cat02': sex,
  $: value,
});

describe('axisSum の取得', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('絞っていない軸が残って同じ県と年に値が2つ来たら止める (最後の値で黙って上書きしない)', async () => {
    vi.stubGlobal('fetch', respond([row('10', '1'), row('7', '2')]));
    await expect(fetchEstatData('app', source)).rejects.toThrow(/13000\|2024000000 に複数の値/);
  });

  it('県と年ごとに1つなら、その値を合計に使う', async () => {
    vi.stubGlobal('fetch', respond([row('10', '1')]));
    const result = await fetchEstatData('app', source);
    expect(result.values.map((v) => v.$)).toEqual(['10']);
  });
});
