import 'server-only';
import { cache } from 'react';

import {
  CONTENT_NAVIGATION,
  contentTagIds,
  type ContentPage,
  type ContentLink,
} from '@stats47/data-configs/content';
import { hrefFor } from '@stats47/data-configs/content/href';
import {
  selectContentRecommendations,
  selectNeighborMunicipalityRankings,
  type ContentContext,
} from '@stats47/data-configs/content/navigation';
import {
  CONTENT_PAGE_GROUPS,
  CONTENT_ENTITY_LINKS,
  readContentPageGroup,
} from '@stats47/data-configs/content/pages';

import { readNavigationArticlesFromR2 } from '@/features/blog/server';

import { selectBlogRelated } from './select-blog-related';
import { selectRankingRelated } from './select-ranking-related';

// React cacheはリクエスト単位。warm isolateに記事の公開状態を保持しない。
const readArticles = cache(readNavigationArticlesFromR2);
const readGroup = cache(readContentPageGroup);
async function readPages(context: ContentContext): Promise<ContentPage[]> {
  const sourceKind = context.sourceId.split(':')[0];
  const groups = CONTENT_PAGE_GROUPS.filter(
    (group) =>
      group.kind !== 'blog' &&
      (context.kinds.includes(group.kind) || group.kind === sourceKind)
  );
  const [rows, articles] = await Promise.all([
    Promise.all(groups.map((group) => readGroup(group.key))),
    readArticles(),
  ]);
  return [
    ...rows.flat(),
    ...articles.map((article) => ({
      id: `blog:${article.slug}`,
      kind: 'blog',
      key: article.slug,
      title: article.title,
      href: hrefFor('blog', { slug: article.slug }),
      published: true,
      rankingKeys: (article.rankingRefs ?? []).map((ref) => ref.rankingKey),
      tagIds: contentTagIds(article.tags.map((tag) => tag.tagKey)),
    })),
  ];
}

export async function readContentRecommendations(context: ContentContext) {
  return selectContentRecommendations(
    await readPages(context),
    [...CONTENT_ENTITY_LINKS, ...CONTENT_NAVIGATION.links] as ContentLink[],
    context
  );
}

const RANKING_RELATED_LIMIT = 3;

/** 都道府県ランキングの関連記事。右レール・本文の枠・テーマの出し分けが同じ結果を使う */
export const readRankingRelatedArticles = cache(async (rankingKey: string) => {
  const context: ContentContext = { sourceId: `ranking:${rankingKey}`, kinds: ['blog'], limit: Number.POSITIVE_INFINITY };
  const pages = await readPages(context);
  return selectRankingRelated({
    rankingKey,
    rankingTitle: pages.find((page) => page.id === context.sourceId)?.title,
    editorialIds: new Set(CONTENT_NAVIGATION.links.filter((link) => link.from === context.sourceId).map((link) => link.to)),
    candidates: selectContentRecommendations(pages, [...CONTENT_ENTITY_LINKS, ...CONTENT_NAVIGATION.links] as ContentLink[], context),
    limit: RANKING_RELATED_LIMIT,
  });
});

/** 記事の関連記事。本文がリンク済みの記事は外し、指標もタグも合わなければ同じ出典調査の記事を出す */
export async function readBlogRelatedArticles({ slug, rankingKeys, tagIds, surveyIds, linkedSlugs, limit }: {
  slug: string;
  rankingKeys: readonly string[];
  tagIds: readonly string[];
  surveyIds: readonly string[];
  linkedSlugs: readonly string[];
  limit: number;
}) {
  const [candidates, articles] = await Promise.all([
    readContentRecommendations({ sourceId: `blog:${slug}`, kinds: ['blog'], rankingKeys, tagIds, limit: limit + linkedSlugs.length }),
    readArticles(),
  ]);
  return selectBlogRelated({
    slug, candidates, linkedSlugs, surveyIds, limit,
    articles: articles.map((article) => ({ ...article, published: article.published === true, surveyIds: article.surveyIds })),
    hrefOf: (target) => hrefFor('blog', { slug: target }),
  });
}

/** 市区町村ランキングの隣の指標。県別ページでは、その県で公開している指標だけに絞る */
export async function readNeighborMunicipalityRankings(
  options: Parameters<typeof selectNeighborMunicipalityRankings>[1]
) {
  const groups = CONTENT_PAGE_GROUPS.filter(
    ({ kind }) => kind === 'municipality-ranking' || kind === 'municipality-theme'
  );
  const rows = await Promise.all(groups.map((group) => readGroup(group.key)));
  return selectNeighborMunicipalityRankings(rows.flat(), options);
}
