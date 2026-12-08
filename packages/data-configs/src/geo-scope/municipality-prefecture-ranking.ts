import data from '../../../../data/municipalities/catalog/prefecture-ranking.json';

/**
 * 「県名×市区町村ランキング」(`/municipalities/ranking/<key>/<prefCode>`) を作る指標 (MUNI-PREF-RANKING-ROUTE-01)。
 * 選定の記録と理由は台帳 `municipalities.prefecture-ranking` (data/municipalities/catalog/prefecture-ranking.json + Schema)。
 * 台帳の段階 (waves) のうち、本番に出すと決めた段階 (status が released) の指標だけを作る。
 * 段階に載せる条件 (全 47 県で県内の値が下限以上・最新年が 2010 年以降) と、段階を進める手順は台帳の Schema の説明にある
 * (2026-12-08 に条件を満たす 561 指標を約 100 指標ずつの段階に分けた。MUNI-PREF-RANKING-WAVES-01)。
 */
export const MUNICIPALITY_PREFECTURE_RANKING_KEYS: ReadonlySet<string> = new Set(
  data.waves.filter((wave) => wave.status === 'released').flatMap((wave) => wave.keys)
);

/** 県内でこの数に満たない自治体しか値が無いときはページを作らない (比べる相手が少なすぎる)。指標を足すときは全 47 県で下回らないことを確かめる。 */
export const MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING = 10;

export function isMunicipalityPrefectureRankingKey(rankingKey: string): boolean {
  return MUNICIPALITY_PREFECTURE_RANKING_KEYS.has(rankingKey);
}
