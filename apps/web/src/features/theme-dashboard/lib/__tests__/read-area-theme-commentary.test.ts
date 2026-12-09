import { describe, expect, it, vi } from 'vitest';

import { readAreaThemeCommentary } from '../read-area-theme-commentary';

/**
 * 守る意図: 県×テーマのページの解説は付け足しなので、R2 に無い・読めない・形が違う・別の県やテーマのものは
 * 何も出さない (null) だけにして、ページ本体を落とさない (AREA-THEME-COMMENTARY-01)。
 */
vi.mock('server-only', () => ({}));
vi.mock('@stats47/r2-storage/server', () => ({ fetchFromR2AsJson: vi.fn() }));

const VALID = {
  schemaVersion: 1,
  themeKey: 'manufacturing',
  areaCode: '23000',
  basedOn: [{ rankingKey: 'manufacturing-shipment-amount', yearCode: '2024' }],
  summary: '愛知県の製造業の解説',
  faq: [{ question: 'Q', answer: 'A' }],
};

describe('readAreaThemeCommentary', () => {
  it('監査済みの解説を県とテーマのキーで読む', async () => {
    const fetchJson = vi.fn().mockResolvedValue(VALID);
    await expect(readAreaThemeCommentary('23000', 'manufacturing', fetchJson)).resolves.toEqual(VALID);
    expect(fetchJson).toHaveBeenCalledWith('app/areas/23000/themes/manufacturing/commentary.json');
  });

  it.each([
    ['R2 に無い', () => Promise.resolve(null)],
    ['読み取りが失敗する', () => Promise.reject(new Error('R2 down'))],
    ['形が違う', () => Promise.resolve({ schemaVersion: 2 })],
    ['別の県のもの', () => Promise.resolve({ ...VALID, areaCode: '13000' })],
  ])('%s ときは null を返し例外を投げない', async (_label, impl) => {
    await expect(readAreaThemeCommentary('23000', 'manufacturing', vi.fn(impl))).resolves.toBeNull();
  });
});
