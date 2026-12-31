import { describe, expect, it } from 'vitest';

import { cityEstatSource } from '../../ingest/city-source';
import { METRICS_REGISTRY } from '../../registry';
import type { MetricConfig } from '../../types';
import { KNOWN_MUNICIPALITY_RANKING_KEYS } from '../municipality-known-keys';
import { MUNICIPALITY_SURVEY_EXPANSION } from '../municipality-survey-expansion';

const { batches, candidateKeys, positiveOnlyKeys } = MUNICIPALITY_SURVEY_EXPANSION;
const listed = Object.values(batches).flatMap(({ status, metricKeys }) => metricKeys.map((key) => ({ key, published: status === 'published' && !candidateKeys[key] })));

describe('社会・人口統計体系以外の調査の市区町村の拡充', () => {
  it('指標は 1 つの束にだけ載り、市区町村の値を取れる表がある', () => {
    expect(new Set(listed.map(({ key }) => key)).size).toBe(listed.length);
    const withoutTable = listed.filter(({ key }) => {
      const config = METRICS_REGISTRY[key];
      const source = config?.source.kind === 'estat' ? config.source : config?.citySource;
      return !config?.isActive || !config.entities.includes('city') || !source || !cityEstatSource(config, source);
    });
    expect(withoutTable).toEqual([]);
  });

  it('値の取り込みを待つ指標は公開集合に入らず、ほかはすべて入る', () => {
    expect(listed.filter(({ key, published }) => KNOWN_MUNICIPALITY_RANKING_KEYS.has(key) !== published)).toEqual([]);
  });

  it('保留と 0 除外の指定は、束にある指標だけを指す', () => {
    const keys = new Set(listed.map(({ key }) => key));
    expect([...Object.keys(candidateKeys), ...positiveOnlyKeys].filter((key) => !keys.has(key))).toEqual([]);
  });
});

describe('cityEstatSource: 県と同じ表に市区町村の行がある調査', () => {
  const source = { kind: 'estat', statsDataId: '0003454513', cdCat01: '1', displayName: '国勢調査', url: 'https://www.e-stat.go.jp/' } as const;
  const config = { source, entities: ['prefecture', 'city'] } as unknown as MetricConfig;

  it('専用の取得元が無ければ県と同じ表を読む', () => {
    expect(cityEstatSource(config, source)).toBe(source);
  });

  it('市区町村を対象に含まない指標と、地域を写し替える表では読まない', () => {
    expect(cityEstatSource({ ...config, entities: ['prefecture'] }, source)).toBeNull();
    const remapped = { ...source, areaRemap: 'capital-city-code' } as const;
    expect(cityEstatSource({ ...config, source: remapped }, remapped)).toBeNull();
  });

  it('社会・人口統計体系で対応する市区町村の表が無い分野は、県の表で代用しない', () => {
    const ssds = { ...source, statsDataId: '0000010112' } as const;
    expect(cityEstatSource({ ...config, source: ssds }, ssds)).toBeNull();
  });
});
