// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const batch = vi.hoisted(() => vi.fn());
vi.mock('../../actions/fetch-metric-timeseries', () => ({ fetchMetricTimeseriesBatchAction: batch }));

const ready = { points: [{ year: '2024', yearName: '2024年', value: 1 }], source: 'area' };
const unavailable = { points: [], source: 'none', unavailable: true };

/** 一時的な失敗を「データ無し」として画面に残さない */
describe('fetchMetricTimeseriesBatched', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    batch.mockReset();
  });
  afterEach(() => vi.useRealTimers());

  const call = async (key = 'a') => {
    const { fetchMetricTimeseriesBatched } = await import('../batched-metric-timeseries');
    const pending = fetchMetricTimeseriesBatched(key, '13000');
    await vi.runAllTimersAsync();
    return pending;
  };

  it.each([
    ['通信の失敗', () => batch.mockRejectedValueOnce(new Error('network'))],
    ['R2 の読み取り失敗', () => batch.mockResolvedValueOnce([unavailable])],
  ])('%sは 1 回だけ取り直す', async (_name, failOnce) => {
    failOnce();
    batch.mockResolvedValue([ready]);
    expect(await call()).toEqual(ready);
    expect(batch).toHaveBeenCalledTimes(2);
  });

  it('続けて失敗したら読めなかった印を返し、次の呼び出しでは取り直す', async () => {
    batch.mockRejectedValue(new Error('network'));
    expect(await call()).toEqual(unavailable);
    expect(batch).toHaveBeenCalledTimes(2);
    batch.mockResolvedValue([ready]);
    expect(await call()).toEqual(ready);
  });

  it('データ無しは取り直さない', async () => {
    batch.mockResolvedValue([{ points: [], source: 'none' }]);
    await call();
    expect(batch).toHaveBeenCalledTimes(1);
  });
});
