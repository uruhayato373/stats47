import 'server-only';

import { cache } from 'react';

import { resolveContentTag } from '@stats47/data-configs/content';
import { normalizeUnitsInText } from '@stats47/data-configs/unit';
import { createSnapshotReader } from '@stats47/r2-storage/server';

import { BLOG_SLUG_REDIRECTS } from '../../../config/blog-redirects';
import { KNOWN_PUBLISHED_BLOG_SLUGS } from '../../../config/known-published-blog-slugs';
import { POPULAR_BLOG_ARTICLE_SLUGS } from '../config/popular-articles';
import {
  BLOG_SNAPSHOT_KEY,
  parseBlogSnapshot,
  selectArticlesUsingRankingKeys,
  type ArticleUsingMetrics,
  type BlogSnapshot,
  type SnapshotArticle,
  type SnapshotTagMeta,
} from '../types/snapshot';
import { excludeGoneBlogArticles } from '../utils/exclude-gone-blog-articles';

import type { Article, ArticleFrontmatter } from '../types/article.types';

// module-level キャッシュは持たない (r2-storage-design.md)。
// re-push 直後の取りこぼしや warm isolate の stale 保持を防ぐため毎回 R2 を直接 fetch する。
const readSnapshot = createSnapshotReader<BlogSnapshot, BlogSnapshot>({
  key: BLOG_SNAPSHOT_KEY,
  label: 'blog',
  parse: parseBlogSnapshot,
  select: (snapshot) => snapshot,
  fallback: {
    generatedAt: new Date(0).toISOString(),
    articles: [],
    tagMeta: [],
  },
});

/** この版の middleware が開かせる記事か。下書きのプレビュー (npm run blog:preview) の記事も通す。 */
const isOpenable = (slug: string) =>
  KNOWN_PUBLISHED_BLOG_SLUGS.has(slug) || slug === process.env.BLOG_PREVIEW_SLUG;

/**
 * 同じリクエストの中では 1 回だけ読む (React の cache() はリクエストごとに記憶を捨てる)。
 *
 * 記事のページは 1 回の描画でこのファイルの読み取りを 6 つ以上呼び、そのたびに snapshot 全体の取得・JSON の解析・
 * 終了記事の除外・タグの正規化を繰り返していた (CF-RENDER-CPU-01)。上の「module-level キャッシュは持たない」は
 * 変えていない。次のリクエストは必ず R2 を読み直す。失敗も同じリクエストの中では共有する (読み取りごとに取り直さない)。
 * 返す snapshot は読み取りの間で共有するので、配列や記事を書き換えない (並べ替えは filter・map の後の新しい配列に行う)。
 */
const loadSnapshot = cache(async (): Promise<BlogSnapshot> => {
  // R2/CDN の旧索引が残っていても恒久終了記事への導線を復活させない。
  const snapshot = excludeGoneBlogArticles(await readSnapshot());
  const counts = new Map<string, number>();
  const articles = snapshot.articles
    .filter(article => !Object.hasOwn(BLOG_SLUG_REDIRECTS, article.slug) && isOpenable(article.slug))
    .map(article => {
      const tags = new Map(article.tags.map(value => {
        const tag = resolveContentTag(value.tagKey);
        const canonical = tag ? { tagKey: tag.key, tagId: tag.id } : value;
        return [canonical.tagKey, canonical] as const;
      }));
      if (article.published === true) for (const key of tags.keys()) counts.set(key, (counts.get(key) ?? 0) + 1);
      return { ...article, tags: [...tags.values()] };
    });
  return { ...snapshot, articles, tagMeta: [...counts].map(([tagKey, articleCount]) => ({ tagKey, articleCount })) };
});

const canonicalTagKey = (value: string) => resolveContentTag(value)?.key ?? value;

/** 横断回遊は最新の公開索引を使う。ID台帳に古い記事メタが残っても終了記事を復活させない。 */
export async function readNavigationArticlesFromR2(): Promise<SnapshotArticle[]> {
  return (await loadSnapshot()).articles.filter(article => article.published === true);
}

function toArticle(row: SnapshotArticle): Article {
  const frontmatter: ArticleFrontmatter = {
    title: row.title,
    seoTitle: row.seoTitle ?? undefined,
    description: row.description ?? undefined,
    tags: [],
    published: row.published === true,
    publishedAt: row.publishedAt ?? undefined,
  };
  return {
    slug: row.slug,
    title: row.title,
    seoTitle: row.seoTitle,
    description: row.description,
    filePath: row.filePath,
    published: row.published,
    publishedAt: row.publishedAt,
    format: row.format,
    hasCharts: row.hasCharts,
    ogImageType: row.ogImageType,
    proofreadAt: row.proofreadAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    surveyIds: row.surveyIds ?? [],
    // undefined = 旧 snapshot (未焼き込み)。page が source.json から fallback 解決するので [] に丸めない
    ...(row.sources === undefined ? {} : { sources: row.sources }),
    ...(row.figureSources === undefined ? {} : { figureSources: row.figureSources }),
    tags: JSON.stringify(row.tags ?? []),
    content: '',
    frontmatter,
  };
}

function compareByPublishedAtDesc(
  a: SnapshotArticle,
  b: SnapshotArticle
): number {
  const ap = a.publishedAt ?? '';
  const bp = b.publishedAt ?? '';
  if (ap !== bp) return ap < bp ? 1 : -1;
  const ac = a.createdAt ?? '';
  const bc = b.createdAt ?? '';
  if (ac !== bc) return ac < bc ? 1 : -1;
  return 0;
}

export async function readArticleBySlugFromR2(
  slug: string
): Promise<Article | null> {
  const snapshot = await loadSnapshot();
  const row = snapshot.articles.find(
    (a) => a.slug === slug && a.published === true
  );
  return row ? toArticle(row) : null;
}

export async function readLatestArticlesFromR2(
  limit = 10,
  offset = 0
): Promise<Article[]> {
  const snapshot = await loadSnapshot();
  const published = snapshot.articles
    .filter((a) => a.published === true)
    .sort(compareByPublishedAtDesc);
  return published.slice(offset, offset + limit).map(toArticle);
}

export async function readArticlesByTagKeyFromR2(
  tagKey: string,
  limit = 10,
  offset = 0
): Promise<Article[]> {
  const snapshot = await loadSnapshot();
  const matched = snapshot.articles
    .filter(
      (a) => a.published === true && a.tags.some((t) => t.tagKey === canonicalTagKey(tagKey))
    )
    .sort(compareByPublishedAtDesc);
  return matched.slice(offset, offset + limit).map(toArticle);
}

export async function readAllTagsWithCountFromR2(): Promise<
  { tag: string; tagKey: string; count: number }[]
> {
  const snapshot = await loadSnapshot();
  return snapshot.tagMeta
    .map((t) => ({ tag: t.tagKey, tagKey: t.tagKey, count: t.articleCount }))
    .sort((a, b) => b.count - a.count);
}

export async function readAllUniqueTagsFromR2(): Promise<string[]> {
  const tags = await readAllTagsWithCountFromR2();
  return tags.map((t) => t.tagKey);
}

export async function readArticleTitlesBySlugsFromR2(
  slugs: string[]
): Promise<Record<string, string>> {
  if (slugs.length === 0) return {};
  const snapshot = await loadSnapshot();
  const set = new Set(slugs);
  return Object.fromEntries(
    snapshot.articles
      .filter((a) => set.has(a.slug))
      .map((a) => [a.slug, a.title])
  );
}

/**
 * 記事ページの右レールの「よく読まれている記事」(2026-11-12)。閲覧数の多い順 (POPULAR_BLOG_ARTICLE_SLUGS) のまま、
 * 公開中の記事だけを、表示中の記事を除いて limit 件返す
 */
export async function readPopularArticlesFromR2(
  excludeSlug: string,
  limit: number
): Promise<Array<{ slug: string; title: string }>> {
  const snapshot = await loadSnapshot();
  const bySlug = new Map(snapshot.articles.filter((a) => a.published === true).map((a) => [a.slug, a]));
  return POPULAR_BLOG_ARTICLE_SLUGS.flatMap((slug) => {
    const article = slug === excludeSlug ? undefined : bySlug.get(slug);
    // 題はほかの記事カードと同じく表示時に単位を半角へそろえる (右レールで「100％」が残り unit_symbol_mixing になった。UI-FIX-BLOG-ARTICLE-20261011)
    return article ? [{ slug: article.slug, title: normalizeUnitsInText(article.title) }] : [];
  }).slice(0, limit);
}

export async function readTagKeysForArticleFromR2(
  slug: string
): Promise<Array<{ tagKey: string }>> {
  const snapshot = await loadSnapshot();
  const article = snapshot.articles.find((a) => a.slug === slug);
  return article ? article.tags.map((t) => ({ tagKey: t.tagKey })) : [];
}

export async function readTagsForArticlesFromR2(
  slugs: string[]
): Promise<Map<string, Array<{ tagKey: string }>>> {
  if (slugs.length === 0) return new Map();
  const snapshot = await loadSnapshot();
  const set = new Set(slugs);
  const result = new Map<string, Array<{ tagKey: string }>>();
  for (const a of snapshot.articles) {
    if (!set.has(a.slug)) continue;
    result.set(
      a.slug,
      a.tags.map((t) => ({ tagKey: t.tagKey }))
    );
  }
  return result;
}

export async function readArticleSummariesByTagKeyFromR2(
  tagKey: string,
  limit = 10
): Promise<Array<{ slug: string; title: string; description: string | null; publishedAt: string | null }>> {
  const snapshot = await loadSnapshot();
  // 並べた基準 (公開日) も返し、タグの一覧のカードに日付を出す (HUB-LIST-FINDABILITY-01)
  return snapshot.articles
    .filter(
      (a) => a.published === true && a.tags.some((t) => t.tagKey === canonicalTagKey(tagKey))
    )
    .sort(compareByPublishedAtDesc)
    .slice(0, limit)
    .map((a) => ({ slug: a.slug, title: a.title, description: a.description, publishedAt: a.publishedAt ?? null }));
}

export async function readArticleSummariesByTagKeysFromR2(
  tagKeys: string[],
  limit = 5,
  perTag = limit
): Promise<Array<{ slug: string; title: string; description: string | null }>> {
  if (tagKeys.length === 0) return [];

  const snapshot = await loadSnapshot();
  const published = snapshot.articles
    .filter((article) => article.published === true)
    .sort(compareByPublishedAtDesc);
  const seen = new Set<string>();
  const result: Array<{
    slug: string;
    title: string;
    description: string | null;
  }> = [];

  for (const tagKey of tagKeys) {
    const batch = published
      .filter((article) => article.tags.some((tag) => tag.tagKey === canonicalTagKey(tagKey)))
      .slice(0, perTag);
    for (const article of batch) {
      if (seen.has(article.slug) || result.length >= limit) continue;
      seen.add(article.slug);
      result.push({
        slug: article.slug,
        title: article.title,
        description: article.description,
      });
    }
    if (result.length >= limit) break;
  }

  return result;
}

export async function readArticleSummariesBySurveyIdFromR2(
  /** 調査 ID。同じ調査の別 ID をまとめたハブは配列で渡す */
  surveyId: string | readonly string[],
  limit = 6,
  /** 調査ハブの編集で選んだ記事 (survey-editorial の relatedArticleSlugs)。公開済みなら与えた順に先頭へ置く */
  preferredSlugs: readonly string[] = []
): Promise<Array<{ slug: string; title: string; description: string | null }>> {
  const snapshot = await loadSnapshot();
  const surveyIds = typeof surveyId === 'string' ? [surveyId] : surveyId;
  const index = snapshot.surveyArticleIndex;
  const indexedSlugSet =
    index && surveyIds.some((id) => index[id])
      ? new Set(surveyIds.flatMap((id) => index[id] ?? []))
      : null;
  const preferredOrder = new Map(preferredSlugs.map((slug, index) => [slug, index]));
  const preferred = snapshot.articles
    .filter((article) => article.published === true && preferredOrder.has(article.slug))
    .sort((a, b) => (preferredOrder.get(a.slug) ?? 0) - (preferredOrder.get(b.slug) ?? 0));
  // 編集の指定が無い残りは公開日の新しい順。同じ日に一括公開した記事は slug の順に並ぶだけなので、
  // 家計調査のハブでは bacon・blanket・burdock… と ABC 順の記事が冒頭を占めていた (2026-11-02)
  const rest = snapshot.articles
    .filter(
      (article) =>
        article.published === true &&
        !preferredOrder.has(article.slug) &&
        (indexedSlugSet
          ? indexedSlugSet.has(article.slug)
          : Array.isArray(article.surveyIds) &&
            article.surveyIds.some((id) => surveyIds.includes(id)))
    )
    .sort(compareByPublishedAtDesc);
  return [...preferred, ...rest]
    .slice(0, limit)
    .map((article) => ({
      slug: article.slug,
      title: article.title,
      description: article.description,
    }));
}

/**
 * rankingKey を 2 指標の片方に持つ公開記事 (散布図でその指標と相手指標の関係を扱う記事)。
 * 相関記事は tags が空なのでタグ経由の関連記事には出ない。この索引が唯一の導線になる。
 */
export async function readMetricPairArticlesFromR2(rankingKey: string): Promise<
  Array<{ pairKey: string; slug: string; title: string; description: string | null }>
> {
  const snapshot = await loadSnapshot();
  const byPair = snapshot.metricPairArticleIndex?.[rankingKey];
  if (!byPair) return [];
  const published = new Map(
    snapshot.articles
      .filter((article) => article.published === true)
      .map((article) => [article.slug, article])
  );
  return Object.entries(byPair)
    .flatMap(([pairKey, slugs]) =>
      slugs.flatMap((slug) => {
        const article = published.get(slug);
        return article ? [{ pairKey, article }] : [];
      })
    )
    .sort((a, b) => compareByPublishedAtDesc(a.article, b.article))
    .map(({ pairKey, article }) => ({
      pairKey,
      slug: article.slug,
      title: article.title,
      description: article.description,
    }));
}

/**
 * 渡した指標を使う公開記事 (blog snapshot の rankingArticleIndex)。選び方は selectArticlesUsingRankingKeys。
 */
export async function readArticlesUsingRankingKeysFromR2(
  rankingKeys: readonly string[],
  options: { excludeSlug?: string; limit?: number } = {}
): Promise<ArticleUsingMetrics[]> {
  if (rankingKeys.length === 0) return [];
  return selectArticlesUsingRankingKeys(await loadSnapshot(), rankingKeys, options);
}

/** 記事が使う指標 (blog snapshot の rankingRefs)。記事 → ランキング・テーマの回遊に使う。 */
export async function readRankingKeysForArticleFromR2(slug: string): Promise<string[]> {
  const snapshot = await loadSnapshot();
  const article = snapshot.articles.find((a) => a.slug === slug);
  return (article?.rankingRefs ?? []).map((ref) => ref.rankingKey);
}

export async function readBlogSnapshotMetaFromR2(): Promise<{
  tagMeta: SnapshotTagMeta[];
  generatedAt: string;
}> {
  const snapshot = await loadSnapshot();
  return { tagMeta: snapshot.tagMeta, generatedAt: snapshot.generatedAt };
}

export interface BlogIndexPageResult {
  articles: Article[];
  /** 計測済み slug 順の人気記事。欠落時は新着記事で 3 件まで補完する。 */
  popularArticles: Article[];
  meta: { tagMeta: SnapshotTagMeta[]; generatedAt: string };
  /** 次ページが存在するか (総件数は数えない) */
  hasNextPage: boolean;
  /** 一覧の総ページ数 (最小 1)。一覧が全ページ番号へリンクし、どの記事にも /blog から 2 回で届くようにする */
  totalPages: number;
}

/**
 * `/blog` 一覧が 1 リクエストで必要とするものを snapshot 1 回読みで返す。
 *
 * 個別 reader (`readLatestArticlesFromR2` / `readBlogSnapshotMetaFromR2`) を並べると、
 * module cache を持たない設計上、同一リクエスト内で full snapshot を 3 回取得していた
 * (記事 + meta + 次ページ判定)。module cache を足すと re-push 直後の stale を招くため、
 * 「1 回 load して必要なものを全部返す」形にする。
 *
 * 次ページ判定は `pageSize + 1` 件を切り出して余りの有無で見る (総件数を数えない)。
 */
export async function readBlogIndexPageFromR2(
  pageSize: number,
  offset: number
): Promise<BlogIndexPageResult> {
  const snapshot = await loadSnapshot();
  const published = snapshot.articles
    .filter((a) => a.published === true)
    .sort(compareByPublishedAtDesc);
  const window = published.slice(offset, offset + pageSize + 1);
  const bySlug = new Map(published.map((article) => [article.slug, article]));
  const popularRows: SnapshotArticle[] = [];
  const selectedSlugs = new Set<string>();

  for (const slug of POPULAR_BLOG_ARTICLE_SLUGS) {
    const article = bySlug.get(slug);
    if (!article) continue;
    popularRows.push(article);
    selectedSlugs.add(slug);
  }
  for (const article of published) {
    if (popularRows.length >= 3) break;
    if (selectedSlugs.has(article.slug)) continue;
    popularRows.push(article);
    selectedSlugs.add(article.slug);
  }

  return {
    articles: window.slice(0, pageSize).map(toArticle),
    popularArticles: popularRows.slice(0, 3).map(toArticle),
    meta: { tagMeta: snapshot.tagMeta, generatedAt: snapshot.generatedAt },
    hasNextPage: window.length > pageSize,
    totalPages: Math.max(1, Math.ceil(published.length / pageSize)),
  };
}
