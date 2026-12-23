import { to2DigitPrefCode } from '@stats47/area/area-code';

import data from '../../../../data/municipalities/catalog/prefecture-ranking.json';

/**
 * 「県名×市区町村ランキング」(`/municipalities/ranking/<key>/<prefCode>`) を作る指標 (MUNI-PREF-RANKING-ROUTE-01)。
 * 選定の記録と理由は台帳 `municipalities.prefecture-ranking` (data/municipalities/catalog/prefecture-ranking.json + Schema)。
 * 台帳の段階 (waves) のうち、本番に出すと決めた段階 (status が released) の指標だけを作る。
 * 段階に載せる条件 (全 47 県で県内の値が下限以上・最新年が 2010 年以降) と、段階を進める手順は台帳の Schema の説明にある
 * (2026-12-08 に条件を満たす 561 指標を約 100 指標ずつの段階に分けた。MUNI-PREF-RANKING-WAVES-01)。
 * ここに居る指標でも、県内の値が下限に満たない県のページは無い (台帳の missingPrefectures)。リンク・sitemap・可否の判定は
 * 指標だけで決めず、組で答える isMunicipalityPrefectureRankingPage を使う。
 */
export const MUNICIPALITY_PREFECTURE_RANKING_KEYS: ReadonlySet<string> = new Set(
  data.waves.filter((wave) => wave.status === 'released').flatMap((wave) => wave.keys)
);

/** 県内でこの数に満たない自治体しか値が無い県はページを作らない (比べる相手が少なすぎる)。その県は台帳の missingPrefectures に載せる。 */
export const MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING: number = data.minMunicipalities;

export function isMunicipalityPrefectureRankingKey(rankingKey: string): boolean {
  return MUNICIPALITY_PREFECTURE_RANKING_KEYS.has(rankingKey);
}

/** 指標 → 県別ページを作らない県 (先頭 2 桁) */
const MISSING_PREFECTURES: ReadonlyMap<string, ReadonlySet<string>> = new Map(
  data.missingPrefectures.flatMap(({ prefectures, keys }) => {
    const missing = new Set(prefectures);
    return keys.map((key) => [key, missing] as const);
  })
);

/** 指標と県 (5 桁の県コード) の組に県別ページがあるか。県コードそのものの正しさは見ない */
export function isMunicipalityPrefectureRankingPage(rankingKey: string, prefCode: string): boolean {
  return (
    MUNICIPALITY_PREFECTURE_RANKING_KEYS.has(rankingKey) &&
    !MISSING_PREFECTURES.get(rankingKey)?.has(to2DigitPrefCode(prefCode))
  );
}
