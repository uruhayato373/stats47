// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { invalidDatasetDescriptions } from '../dataset';

describe('recursive Dataset descriptions', () => {
  it('detects missing and short descriptions in @graph, isBasedOn and hasPart', () => {
    const value = { '@graph': [{ '@type': 'Dataset', description: '統'.repeat(50),
      isBasedOn: { '@type': ['CreativeWork', 'Dataset'], description: '短い説明' },
      hasPart: [{ '@type': 'Dataset' }],
    }] };
    expect(invalidDatasetDescriptions(value)).toEqual([
      '$.@graph[0].isBasedOn.description: 4 characters (expected 50–5000)',
      '$.@graph[0].hasPart[0].description: 0 characters (expected 50–5000)',
    ]);
  });
  it('accepts both boundaries and rejects oversized descriptions', () => {
    expect(invalidDatasetDescriptions([50, 5000].map((n) => ({ '@type': 'Dataset', description: '統'.repeat(n) })))).toEqual([]);
    expect(invalidDatasetDescriptions({ '@type': 'Dataset', description: '統'.repeat(5001) })).toHaveLength(1);
  });
});

describe('Dataset を出すコードの検査漏れ', () => {
  // 2026-12-21 に公開した地図ページ 50 件は、ほかの 3 種類が使うこの検査を通しておらず、入れ子の説明が抜けたまま出た
  it('Dataset を組み立てるファイルは、同じ機能のテストが invalidDatasetDescriptions を通す', () => {
    const src = resolve(import.meta.dirname, '../../..');
    const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((file) => /\.tsx?$/.test(file));
    const read = (file: string) => readFileSync(resolve(src, file), 'utf8');
    const featureOf = (file: string) => file.split(/[\\/]/).slice(0, 2).join('/');
    const producers = files.filter((file) => !file.includes('__tests__') && /['"]@type['"]:\s*['"]Dataset['"]/.test(read(file)));
    const checked = new Set(files.filter((file) => file.includes('__tests__') && read(file).includes('invalidDatasetDescriptions(')).map(featureOf));

    expect(producers.length).toBeGreaterThan(0);
    expect(producers.filter((file) => !checked.has(featureOf(file)))).toEqual([]);
  });
});
