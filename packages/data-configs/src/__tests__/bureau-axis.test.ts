import { describe, expect, it } from 'vitest';
import { PREFECTURE_CAPITAL_CITIES } from '@stats47/area';

import { resolveBureauAxis } from '../area-axis';
import { applyBureauAxis } from '../ingest/area-axis-fetch';

/**
 * 法務局・地検の管区の表 (登記・戸籍・検察) を 47 都道府県にする写像。北海道の 4 管区を足し忘れると、
 * 北海道の値が札幌の管区だけになって順位が下がる。上位の管区 (「札幌法務局管内」) を混ぜると二重に数える。
 */
const cities = PREFECTURE_CAPITAL_CITIES.map((c) => c.name.replace(/市$|都区部$|区部$/, '')).filter((c) => c !== '札幌');
const members = [
  { code: '0', name: '総数' },
  { code: 'r1', name: '札幌法務局管内' },
  { code: 's', name: '札幌法務局' },
  { code: 'h', name: '函館地方法務局' },
  { code: 'a', name: '旭川地方法務局' },
  { code: 'k', name: '釧路地方法務局' },
  ...cities.map((c) => ({ code: `c-${c}`, name: `${c}地方法務局` })),
];
const row = (code: string, value: string) => ({ '@area': code, '@time': '2025000000', $: value });
const fetched = (values: ReturnType<typeof row>[]) => ({ values, sources: [], raw: { totalNumber: values.length, toNumber: values.length } });

describe('bureau (法務局・地検の管区)', () => {
  it('50 管区を 47 都道府県へ写し、総数と上位の管区は採らない', () => {
    const byCode = resolveBureauAxis(members);
    expect(byCode.size).toBe(50);
    expect(new Set(byCode.values()).size).toBe(47);
    expect(byCode.has('r1')).toBe(false);
    expect(byCode.get('c-東京')).toBe('13000');
    expect(byCode.get('c-那覇')).toBe('47000');
  });

  it('「東京高検管内_横浜地検管内」は最後の部分で決め、内訳の「横浜地検管内_区検」は採らない', () => {
    const kensatsu = members.map((m) => ({ ...m, name: m.name.replace(/(?:地方)?法務局$/, '地検管内') })).map((m) => ({ ...m, name: `東京高検管内_${m.name}` }));
    expect(resolveBureauAxis([...kensatsu, { code: 'x', name: '横浜地検管内_区検' }]).size).toBe(50);
  });

  it('管区が欠けた表・同じ管区が 2 回ある表は止める', () => {
    expect(() => resolveBureauAxis(members.slice(0, -1))).toThrow(/49 件/);
    expect(() => resolveBureauAxis([...members, { code: 'z', name: '水戸地方法務局' }])).toThrow(/2 回/);
  });

  it('北海道は 4 管区の和にし、全部欠測なら欠測、同じ管区の重なりは止める', () => {
    const run = (values: ReturnType<typeof row>[]) => applyBureauAxis('0', 'area', members, fetched(values), null).values;
    expect(run([row('0', '99'), row('r1', '10'), row('s', '4'), row('h', '3'), row('a', '2'), row('k', '-'), row('c-東京', '7')]))
      .toEqual([row('01000', '9'), row('13000', '7')]);
    expect(run(['s', 'h', 'a', 'k'].map((c) => row(c, '-')))[0].$).toBe('-');
    expect(() => run([row('s', '4'), row('s', '5')])).toThrow(/2 つ/);
  });
});
