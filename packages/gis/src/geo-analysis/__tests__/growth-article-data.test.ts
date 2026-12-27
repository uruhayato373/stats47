import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { countCities, openEvidence, topCities, writeFigure } from '../growth/article-data';
import { PREFS } from '../growth/common';

let outbox: string;
const write = (status: string) => {
  const dir = path.join(outbox, 'main/data/evidence');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'conservation.json'), JSON.stringify({ status }));
  fs.writeFileSync(path.join(dir, 'summary.json'), '{}');
  fs.writeFileSync(path.join(dir, 'prefectures.csv'), ['pref,prefName,far', ...PREFS.map((p) => `${p.code},${p.name},1`)].join('\n'));
  fs.writeFileSync(path.join(dir, 'municipalities.csv'), [
    'code,name,municipality,excluded,far',
    '01100,北海道 札幌市,1,,50',
    '01101,北海道 札幌市 中央区,0,,90',
    '01202,北海道 函館市,1,区画が20未満,80',
    '01203,北海道 小樽市,1,,60',
  ].join('\n'));
};
beforeEach(() => { outbox = fs.mkdtempSync(path.join(os.tmpdir(), 'growth-article-')); });
afterEach(() => fs.rmSync(outbox, { recursive: true }));

describe('記事の図の材料', () => {
  it('行政区と順位から外した市区町村を、並べるときも数えるときも入れない', () => {
    write('PASS');
    const e = openEvidence('main', outbox);
    expect(topCities(e, 'far', 10).map((i) => i.areaName)).toEqual(['北海道小樽市', '北海道札幌市']);
    expect(countCities(e, (r) => Number(r.far) > 55)[0]!.value).toBe(1);
  });

  it('検算に落ちた集計からは図を作らない', () => {
    write('FAIL');
    expect(() => openEvidence('main', outbox)).toThrow('検算が PASS でない');
  });

  it('同じ値は同じ順位にし、読んだ集計の SHA-256 を出典に残す', () => {
    write('PASS');
    const e = openEvidence('main', outbox);
    writeFigure('a', 'main', { name: 'x', label: 'x', year: '2020', subtitle: '', unit: '人', formula: 'f', items: [{ areaName: 'A', value: 2 }, { areaName: 'B', value: 2 }, { areaName: 'C', value: 1 }], source: e.cities }, outbox);
    const read = (f: string) => JSON.parse(fs.readFileSync(path.join(outbox, 'a/data', f), 'utf8'));
    expect(read('x-ranking.json').data.map((r: { rank: number }) => r.rank)).toEqual([1, 1, 3]);
    expect(read('x-ranking.source.json').inputSha256).toBe(e.cities.sha);
  });
});
