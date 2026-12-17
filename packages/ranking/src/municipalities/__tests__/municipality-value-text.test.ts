import { describe, expect, it } from 'vitest';

import { formatMunicipalityValueText, hasScaledUnit, resolveMunicipalityValueDisplay } from '../municipality-value-text';

describe('市区町村の文で値を書く', () => {
  it('10 万未満は万に寄せず桁区切りで書く (札幌市の出生数が「1万人」になっていた)', () => {
    expect(formatMunicipalityValueText(10352, '人')).toBe('10,352人');
    expect(formatMunicipalityValueText(947, '人')).toBe('947人');
  });

  it('10 万以上と、倍率付きの単位 (百万円) は共通の整形で万・億・兆に寄せる', () => {
    expect(formatMunicipalityValueText(3_750_000, '人')).toBe('375万人');
    expect(formatMunicipalityValueText(20_527_151, '百万円')).toBe('20.5兆円');
  });

  it('無次元の単位は付けない (「1.48指数」と読めない書き方をしない)', () => {
    expect(formatMunicipalityValueText(1.48, '指数')).toBe('1.48');
  });

  it('率は今までどおり (％)', () => {
    expect(formatMunicipalityValueText(31.2, '％')).toContain('31.2');
  });
});

describe('表・地図・要点で同じ値の書き方をする', () => {
  it('寄せた値には元の単位の正確な値を添える', () => {
    expect(resolveMunicipalityValueDisplay(20_527_151, '百万円', 0)).toEqual({ value: '20.5', unit: '兆円', exact: '20,527,151 百万円' });
  });

  it('寄せない値は小数桁をそろえ、正確な値を重ねて書かない (44.0 が 44 にならない)', () => {
    expect(resolveMunicipalityValueDisplay(44, '％', 1)).toEqual({ value: '44.0', unit: '%' });
    expect(resolveMunicipalityValueDisplay(947, '人', 0)).toEqual({ value: '947', unit: '人' });
  });

  it('目盛りも単位ごと寄せるのは、倍率を持つ単位だけ', () => {
    expect(['百万円', '千人'].map(hasScaledUnit)).toEqual([true, true]);
    expect(['人', '％', '指数'].map(hasScaledUnit)).toEqual([false, false, false]);
  });
});
