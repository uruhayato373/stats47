import { afterEach, describe, expect, it, vi } from 'vitest';

import { processOne } from '../ingest/process-one';
import type { MetricConfig } from '../types';

const { fetchEstatData } = vi.hoisted(() => ({ fetchEstatData: vi.fn() }));
vi.mock('../ingest/estat-fetch', async (original) => ({ ...(await original<object>()), fetchEstatData }));

/**
 * 2027-01-01: 内訳の無い区分を指した指標が行数だけで取得の段を通り、送信の段の検査で約 1,500 件の束を止めた。
 */
const metric = {
  key: 'example',
  title: '例',
  unit: '人',
  entities: ['prefecture'],
  years: { years: [2024] },
  yearFormat: 'calendar',
  source: { kind: 'estat', statsDataId: '0000000003', cdCat01: '01' },
} as unknown as MetricConfig;
const respond = (value: string) => {
  const values = [{ '@area': '01000', '@time': '2024000000', '@cat01': '01', $: value }];
  fetchEstatData.mockResolvedValue({
    values,
    raw: { totalNumber: 1, toNumber: 1 },
    sources: [{ kind: 'estat-api', statsDataId: '0000000003', catalogVersion: null, sliceKeys: [], manifestSha256: null }],
  });
};

afterEach(() => { vi.unstubAllGlobals(); });

describe('値がすべて欠測の指標', () => {
  it('行があっても 0 件と同じ扱いで止め、値が 1 つでもあれば止めない', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    respond('-');
    expect(await processOne(metric, 'APP', true)).toMatchObject({ ok: false, status: 'empty' });
    respond('5');
    expect((await processOne(metric, 'APP', true)).rows).toBe(1);
  });
});
