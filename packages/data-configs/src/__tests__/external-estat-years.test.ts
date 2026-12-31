import { afterEach, describe, expect, it, vi } from 'vitest';

import { addsEstatYearsToExternal, processOne } from '../ingest/process-one';
import type { MetricConfig } from '../types';

/**
 * 出どころが e-Stat の外の指標に、e-Stat の古い表から過去の年だけを足す経路を守る。
 * 主出典の年を公開中の値から引き継がないと、過去の年だけの値で本番の新しい年を消してしまう。
 */
const base = {
  key: 'example',
  title: '例',
  unit: '人',
  entities: ['prefecture'],
  years: { years: [2005, 2024] },
  yearFormat: 'fiscal',
  source: { kind: 'external', fetcherKey: 'manual' },
} as unknown as MetricConfig;
const withEstatYears = {
  ...base,
  supplementalSources: [{ years: [2005], reason: 'test', source: { kind: 'estat', statsDataId: '0000000000', cdCat01: '01' } }],
} as unknown as MetricConfig;

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('外の出典の指標に e-Stat の過去の年を足す', () => {
  it('e-Stat の補完を持つ external だけを対象にする', () => {
    expect(addsEstatYearsToExternal(withEstatYears)).toBe(true);
    expect(addsEstatYearsToExternal(base)).toBe(false);
    expect(addsEstatYearsToExternal({ ...withEstatYears, source: { kind: 'estat', statsDataId: '0000000001' } } as unknown as MetricConfig)).toBe(false);
  });

  it('補完の無い external はこれまでどおり取り込まない', async () => {
    const result = await processOne(base, 'APP', true);
    expect(result.status).toBe('skip');
  });

  it('主出典の年が公開中に無ければ、過去の年だけで上書きせずに止める', async () => {
    vi.stubEnv('R2_PUBLIC_FETCH_URL', 'https://r2.example');
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ rows: [{ areaCode: '01000', yearCode: '2005', value: 1 }] }), { status: 200 }));
    const result = await processOne(withEstatYears, 'APP', true);
    expect(result.status).toBe('fail');
    expect(result.message).toMatch(/主出典の年が無い/);
  });

  it('市区町村だけの補完は、県の過去の年を足すものとして数えない', () => {
    const cityOnly = { ...withEstatYears, supplementalSources: withEstatYears.supplementalSources!.map((s) => ({ ...s, entities: ['city'] })) } as unknown as MetricConfig;
    expect(addsEstatYearsToExternal(cityOnly)).toBe(false);
  });

  it('市区町村の出典を別に持つ指標でも、県の過去の年を足す (年だけ宣言して値が入らない状態にしない)', async () => {
    vi.stubEnv('R2_PUBLIC_FETCH_URL', 'https://r2.example');
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ rows: [{ areaCode: '01000', yearCode: '2005', value: 1 }] }), { status: 200 }));
    const both = { ...withEstatYears, entities: ['prefecture', 'city'], citySource: { kind: 'estat', statsDataId: '0000000002' } } as unknown as MetricConfig;
    const result = await processOne(both, 'APP', true);
    expect(result.message).toMatch(/主出典の年が無い/);
  });
});
