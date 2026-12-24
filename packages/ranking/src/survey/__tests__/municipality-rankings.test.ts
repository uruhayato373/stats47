import { describe, expect, it } from 'vitest';
import { METRICS_REGISTRY } from '@stats47/data-configs';
import { KNOWN_MUNICIPALITY_RANKING_KEYS } from '@stats47/data-configs/geo-scope';
import { municipalityRankingsForSurvey, municipalitySurveysWithoutHub } from '../municipality-rankings';
import surveys from '../../../../../data/surveys/master/surveys.json';

describe('調査別の市区町村ランキング', () => {
  it('市区町村だけの保育所数や県と共通のごみ排出量を、それぞれの原典から案内する', () => {
    const welfare = municipalityRankingsForSurvey('social-welfare-facility-survey').map(x => x.rankingKey);
    const waste = municipalityRankingsForSurvey('waste-management-survey').map(x => x.rankingKey);
    expect(welfare).toContain('nursery-facility-count');
    expect(waste).toContain('waste-per-capita-per-day');
    expect(waste).not.toContain('nursery-facility-count');
    expect(municipalityRankingsForSurvey('unknown')).toEqual([]);
  });

  it('県のハブがない調査だけを直接案内し、調査一覧の取得失敗を未掲載と見なさない', () => {
    const absent = 'broadcast-reception-contract-statistics';
    const hubs = new Set(surveys.map(s => s.id).filter(id => id !== absent));
    const direct = municipalitySurveysWithoutHub(hubs);
    expect(direct.map(s => s.id)).toEqual([absent]);
    expect(direct[0].rankings.map(x => x.rankingKey)).toContain('broadcast-reception-contracts');
    hubs.add(absent);
    expect(municipalitySurveysWithoutHub(hubs)).toEqual([]);
    expect(municipalitySurveysWithoutHub(new Set())).toEqual([]);
  });

  it('出典が複数でも同じ調査に重複を出さず、非公開の指標を案内しない', () => {
    const all = new Set<string>();
    for (const survey of surveys) {
      const keys = municipalityRankingsForSurvey(survey.id).map(x => x.rankingKey);
      expect(new Set(keys).size, survey.id).toBe(keys.length);
      for (const key of keys) all.add(key);
    }
    // 統計調査ではない行政の集計 (ふるさと納税) は調査ハブを持たない。理由付きで宣言した指標だけを除く
    const fromSurvey = [...KNOWN_MUNICIPALITY_RANKING_KEYS].filter(key => {
      const metric = METRICS_REGISTRY[key];
      return !(metric.surveyScope === 'not-applicable' && metric.surveyScopeReason);
    });
    expect(all).toEqual(new Set(fromSurvey));
  });
});
