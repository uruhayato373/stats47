import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { assertRetentionDateReached, assertUnchangedRetentionInventory, LICENSE_RETENTION_TARGETS } from '../license-retention';

const expected = [{ key: 'app/stats/dam-count/values.json', bytes: 12, etag: 'original' }];

describe('approved license remediation deletion boundary', () => {
  it('accepts exactly the preserved key, wire bytes and ETag', () => {
    expect(() => assertUnchangedRetentionInventory(expected, [...expected])).not.toThrow();
  });
  it.each([
    [],
    [...expected, { key: 'app/stats/other/values.json', bytes: 1, etag: 'new' }],
    [{ ...expected[0], bytes: 13 }],
    [{ ...expected[0], etag: 'concurrent-replacement' }],
    [{ ...expected[0], key: 'app/stats/other/values.json' }],
    [expected[0], expected[0]],
  ])('rejects missing, added, changed or duplicate objects before any deletion', (...objects) => {
    expect(() => assertUnchangedRetentionInventory(expected, objects)).toThrow();
  });
  it('ブログの撤去は、公開 R2 の記事フォルダの審査記録と prompt だけ (記事本文・図・データを含めない)', () => {
    const blog = LICENSE_RETENTION_TARGETS.find((target) => target.id === 'blog-public-private-files-20261116');
    expect(blog).toBeDefined();
    for (const object of blog!.objects) {
      expect(object.key).toMatch(/^app\/blog\/[a-z0-9][a-z0-9-]*\/(review\.md|article\.prompt\.txt)$/);
    }
    expect(blog!.prefixes).toEqual(blog!.objects.map((object) => object.key));
  });

  it('pins the approved raw, retired rankings, obsolete sidecars and three blogs only', () => {
    expect(LICENSE_RETENTION_TARGETS.map((target) => target.objects.length)).toEqual([435, 125, 2, 53, 1, 3, 1, 1399, 19, 718, 71]);
    expect(LICENSE_RETENTION_TARGETS.map((target) => target.objects.reduce((sum, object) => sum + object.bytes, 0)))
      .toEqual([48973241, 2111153, 19632, 2408761, 9100, 21052, 15317, 1044374, 36317, 2842515, 61415170]);
    const rawIds = new Set(LICENSE_RETENTION_TARGETS[0].objects.map((object) => object.key.split('/')[2]));
    expect([...rawIds].sort()).toEqual(['C02', 'C09', 'C23', 'P03', 'P12', 'P13', 'P17', 'P18', 'P35', 'W01', 'W05']);
    const retired = ['dam-count', 'hydroelectric-power-plant-count', 'thermal-power-plant-count',
      'nuclear-power-plant-count', 'geothermal-power-plant-count', 'wind-power-plant-count-facility',
      'biomass-power-station-count', 'tourism-resource-count', 'fishing-port-count'];
    for (const object of LICENSE_RETENTION_TARGETS[1].objects) {
      expect(retired.some((key) => object.key.startsWith(`app/stats/${key}/`) ||
        object.key.startsWith(`app/ranking/${key}/`) || object.key === `app/correlation/by-ranking-key/${key}.json`)).toBe(true);
    }
    expect(LICENSE_RETENTION_TARGETS[2].objects.map((object) => object.key).sort()).toEqual([
      'app/ranking/fishing-port-count-ksj/values-per-household.json',
      'app/ranking/roadside-station-count/values-per-household.json',
    ]);
    expect(LICENSE_RETENTION_TARGETS[3].prefixes).toEqual([
      'app/blog/airport-count-vs-wind-power-plant-count-facility/',
      'app/blog/dam-count-prefecture-gap/',
      'app/blog/dam-count-vs-road-expressway-length/',
    ]);
    expect(LICENSE_RETENTION_TARGETS[4].prefixes).toEqual([
      'app/ranking/port-count/values-per-household.json',
    ]);
    expect(LICENSE_RETENTION_TARGETS[5].prefixes).toEqual([
      'app/blog/roadside-station-count-prefecture-gap/article.prompt.txt',
      'app/blog/roadside-station-count-vs-forest-road-length/article.prompt.txt',
      'app/blog/roadside-station-prefecture-gap/data/values.json',
    ]);
    for (const target of LICENSE_RETENTION_TARGETS) {
      expect(new Set(target.objects.map((object) => object.key)).size).toBe(target.objects.length);
      for (const object of target.objects) {
        expect(target.prefixes.some((prefix) => prefix.endsWith('/') ? object.key.startsWith(prefix) : object.key === prefix)).toBe(true);
      }
    }
  });
  it('旧版 24 の撤去は、承認日 (JST) より前に消せず、今の台帳が使う表示用ファイルを含まない', () => {
    const target = LICENSE_RETENTION_TARGETS.find((item) => item.id === 'superseded-ksj-a51-a53-v24-20261229')!;
    expect(() => assertRetentionDateReached(target.notBefore, new Date('2026-12-28T14:59:59Z'))).toThrow();
    expect(() => assertRetentionDateReached(target.notBefore, new Date('2026-12-28T15:00:00Z'))).not.toThrow();
    const pages = readFileSync(path.resolve(__dirname, '../../../../../../data/geo/source-pages/pages.json'), 'utf8');
    for (const { key } of target.objects) {
      expect(key).toMatch(/^(gis\/mlit-ksj\/A5[13]\/24\/|app\/geo\/datasets\/A53\/areas\/)/);
      if (key.startsWith('app/')) expect(pages).not.toContain(path.basename(key, '.bin'));
    }
  });
  it('checks out the dispatch revision rather than unrelated develop changes', () => {
    const workflow = readFileSync(path.resolve(__dirname, '../../../../../../.github/workflows/r2-maintenance.yml'), 'utf8');
    expect(workflow).toContain('ref: ${{ github.sha }}');
    expect(workflow).not.toContain('ref: develop');
  });
  it('pins separately approved added AI object without widening the original125 inventory', () => {
    const added = LICENSE_RETENTION_TARGETS[6];
    expect(added.id).toBe('license-remediation-added-biomass-ai-20260906');
    expect(added.prefixes).toEqual(['app/ranking/biomass-power-station-count/ai-content.json']);
    expect(added.objects).toEqual([{ key: added.prefixes[0], bytes: 15317, etag: '"fa40218b7e3a98e332015dcd52371ad8"' }]);
    expect(LICENSE_RETENTION_TARGETS[1].objects.some((object) => object.key === added.prefixes[0])).toBe(false);
  });
  it('pins retired city profiles and municipality-only prefecture items to exact file keys', () => {
    const [profiles, items] = LICENSE_RETENTION_TARGETS.slice(7);
    expect(profiles.id).toBe('retired-city-profile-20261022');
    expect(items.id).toBe('retired-municipality-only-ranking-items-20261022');
    // ファイル単位の key だけ。databook.json や他の配信ファイルを prefix で巻き込まない
    for (const prefix of profiles.prefixes) expect(prefix).toMatch(/^app\/areas\/\d{5}\/cities\/\d{5}\/profile\.json$/);
    for (const prefix of items.prefixes) expect(prefix).toMatch(/^app\/ranking\/[a-z0-9-]+\/item\.json$/);
    expect(profiles.prefixes).toEqual(profiles.objects.map((object) => object.key));
    expect(items.prefixes).toEqual(items.objects.map((object) => object.key));
  });
});
