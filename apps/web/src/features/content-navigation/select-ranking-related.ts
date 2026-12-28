/**
 * ランキングページの「関連記事」に残す記事と並び (ページと公開 URL の監査が同じ関数を使う)。
 * ブラウザとサーバーのどちらの依存も持たない。
 *
 * 候補 (指標を使う記事) は共通の selectContentRecommendations が出し、ここは指標の順位を見ている人の
 * 読み物にならないものを外す。残らないときは出さない (代わりの行き先はテーマ。RankingThemeLinks)。
 */
import { fetchPrefectures, prefectureShortName } from '@stats47/area';
import { CONTENT_NAVIGATION, contentTagIds } from '@stats47/data-configs/content';

import type { ContentRecommendation } from '@stats47/data-configs/content/navigation';

/**
 * 記事が使う指標がこれを超え、かつ 1 つの県を紹介する記事は、カードに出る題にその指標の名前があるときだけ残す。
 * 県の食卓の紹介は 14〜74 指標を使い、多くの指標は本文の表の 1 行にすぎない (2026-12-26 の公開記事)。
 * 県をまたいで比べる記事 (生鮮魚介 18 品目の東西など) は、指標が多くても残す。
 */
export const MAX_FOCUSED_METRICS = 12;

// 県のタグは「青森県」と「東京」のどちらの書き方もある
const PREFECTURE_TAG_IDS: ReadonlySet<string> = new Set(
  contentTagIds(fetchPrefectures().flatMap((pref) => [pref.prefName, prefectureShortName(pref.prefName)])),
);

/** 制作手順の記事のタグ。県のページと同じく、数字を見ている人をそこへは送らない */
const PRODUCTION_TAG_IDS: ReadonlySet<string> = new Set(CONTENT_NAVIGATION.excludedArticleTagIdsByKind.area);

export type RankingArticleRejection = 'production' | 'prefectureProfile';

export interface RankingArticleContext {
  rankingKey: string;
  /** 指標の題。無ければ、指標を多く使う県の紹介は題の一致で残せない */
  rankingTitle?: string;
  /** 編集者がこのランキングから明示して結んだ記事の ID。条件を当てない */
  editorialIds: ReadonlySet<string>;
}

/** 指標の題から、記事の題に現れる呼び方を取る (「じゃがいも消費量」→「じゃがいも」) */
export function metricNameInTitle(rankingTitle: string): string {
  return rankingTitle
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/の?(消費支出額|消費支出|消費量|支出額|生産量|収穫量|出荷量|漁獲量|件数|人数|総数|数量|割合|比率|指数|時間|者数|数|量|額|率)$/, '')
    .trim();
}

export function rankingArticleRejection(
  item: ContentRecommendation,
  { rankingTitle, editorialIds }: RankingArticleContext,
): RankingArticleRejection | null {
  if (editorialIds.has(item.id)) return null;
  if (item.tagIds?.some((id) => PRODUCTION_TAG_IDS.has(id))) return 'production';
  if ((item.rankingKeys?.length ?? 0) <= MAX_FOCUSED_METRICS) return null;
  if (!item.tagIds?.some((id) => PREFECTURE_TAG_IDS.has(id))) return null;
  const name = rankingTitle ? metricNameInTitle(rankingTitle) : '';
  return name && item.title.includes(name) ? null : 'prefectureProfile';
}

/** 記事の slug が指標キーそのもの、またはキーで始まる単独の記事 (2 指標の比較「-vs-」は含めない) */
function isMetricArticle(slug: string, rankingKey: string): boolean {
  return slug === rankingKey || (slug.startsWith(`${rankingKey}-`) && !slug.includes('-vs-'));
}

export function selectRankingRelated({ candidates, limit, ...context }: RankingArticleContext & {
  /** 指標を使う記事の全件 (共通の並び) */
  candidates: readonly ContentRecommendation[];
  limit: number;
}): ContentRecommendation[] {
  const kept = candidates.filter((item) => !rankingArticleRejection(item, context));
  const own = (item: ContentRecommendation) => isMetricArticle(item.key, context.rankingKey);
  // この指標を主題にした記事は、指標の少ない比較記事より先に出す (安定ソートで残りの並びは変えない)
  return [...kept].sort((a, b) => Number(own(b)) - Number(own(a))).slice(0, limit);
}
