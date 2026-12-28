// @vitest-environment node
import { findInfraNetwork, type AirportNearest } from '@stats47/gis/infra-history';
import { describe, expect, it } from 'vitest';

import { airportNearestAnswer } from '../airport-nearest-answer';
import { resolveInfraScope } from '../infra-history-scope';
import { buildInfraHistoryDescription } from '../infra-history-structured-data';

const network = findInfraNetwork('airport')!;
const tochigi: AirportNearest = {
  airports: 0,
  meanKm: 62.6,
  over50kmPct: 88.8,
  nearest: [
    { name: '百里飛行場', sharePct: 69.4 },
    { name: '福島空港', sharePct: 17.5 },
    { name: '調布飛行場', sharePct: 13.1 },
  ],
};

describe('いちばん近い空港の答え', () => {
  it('空港の無い県は無いと答え、多い順に 2 つまでを通称付きで挙げる', () => {
    expect(airportNearestAnswer(network, '栃木県', tochigi)).toBe(
      '栃木県に定期便のある空港はありません（2021年度時点）。いちばん近い空港は、69.4%の人にとって百里飛行場（茨城空港）、17.5%の人にとって福島空港です。',
    );
  });

  it('ごく一部の人だけの空港は文に挙げない', () => {
    const answer = airportNearestAnswer(network, '埼玉県', {
      ...tochigi,
      nearest: [{ name: '調布飛行場', sharePct: 95.4 }, { name: '百里飛行場', sharePct: 4.6 }],
    });
    expect(answer).not.toContain('百里飛行場');
  });

  it('description は空港の無い県だけ答えを先に書き、空港のある県と読めないときは変遷の文のまま', () => {
    const scope = resolveInfraScope('airport', '09')!;
    const history = buildInfraHistoryDescription(network, scope, null);
    expect(buildInfraHistoryDescription(network, scope, null, tochigi)).toMatch(/^栃木県に定期便のある空港はありません（2021年度時点）。/);
    expect(buildInfraHistoryDescription(network, scope, null, { ...tochigi, airports: 1 })).toBe(history);
    expect(buildInfraHistoryDescription(network, scope, null, null)).toBe(history);
  });
});
