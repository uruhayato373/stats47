import { METRICS_REGISTRY } from '@stats47/data-configs';
import { canonicalSurveyHubKey } from '@stats47/data-configs/content/href';
import { buildMunicipalityRankingSubtitles, KNOWN_MUNICIPALITY_RANKING_KEYS } from '@stats47/data-configs/geo-scope';

import surveys from '../../../../data/surveys/master/surveys.json';
import { resolveSurveyLinkage } from '../builders/build-ranking-item-from-metric';
import { municipalityRankingDisplayTitle } from '../municipalities/municipality-names';

interface SurveyCityRanking {
  rankingKey: string;
  title: string;
}

// 調査ハブと同じ別名統合・系列終了の扱い (終わった系列は出さない。その調査の全部が終わっているときだけ出す)。市区町村だけの指標もあるので県の一覧から推定しない。
function buildIndex() {
  const subtitles = buildMunicipalityRankingSubtitles();
  const bySurvey = new Map<string, SurveyCityRanking[]>();
  const ended = new Map<string, SurveyCityRanking[]>();
  for (const rankingKey of KNOWN_MUNICIPALITY_RANKING_KEYS) {
    const metric = METRICS_REGISTRY[rankingKey];
    if (metric.isActive === false) continue;
    const { surveyIds } = resolveSurveyLinkage(
      metric.citySource ? { ...metric, source: metric.citySource } : metric,
      METRICS_REGISTRY,
    );
    const title = municipalityRankingDisplayTitle({ title: metric.title, subtitle: subtitles.get(rankingKey) });
    for (const id of new Set(surveyIds.map(canonicalSurveyHubKey))) {
      const target = metric.seriesEnd ? ended : bySurvey;
      const list = target.get(id) ?? [];
      list.push({ rankingKey, title });
      target.set(id, list);
    }
  }
  for (const [id, list] of ended) if (!bySurvey.has(id)) bySurvey.set(id, list);
  return bySurvey;
}

let index: ReturnType<typeof buildIndex> | undefined;

export function municipalityRankingsForSurvey(surveyKey: string): readonly SurveyCityRanking[] {
  index ??= buildIndex();
  return index.get(canonicalSurveyHubKey(surveyKey)) ?? [];
}

// 県版がない調査は詳細ページ自体が存在しない。調査一覧から公開中の市区町村版へ直接つなぐ。
export function municipalitySurveysWithoutHub(hubs: ReadonlySet<string>) {
  if (!hubs.size) return [];
  return surveys.flatMap(({ id, name, isActive }) => {
    if (!isActive || canonicalSurveyHubKey(id) !== id || hubs.has(id)) return [];
    const rankings = municipalityRankingsForSurvey(id);
    return rankings.length ? [{ id, name, rankings }] : [];
  });
}
