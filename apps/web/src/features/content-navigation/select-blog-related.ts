/**
 * 記事の「関連記事」に出す行き先の選び方 (ページと公開 URL の監査が同じ関数を使う)。
 * ブラウザとサーバーのどちらの依存も持たない。
 */
import type { ContentRecommendation } from '@stats47/data-configs/content/navigation';

/** 本文の Markdown がリンクしている、ほかの記事の slug */
export function linkedBlogSlugs(content: string, selfSlug: string): string[] {
  const slugs = [...content.matchAll(/\]\((?:https:\/\/stats47\.jp)?\/blog\/([a-z0-9-]+)\/?(?:[#?][^)\s]*)?\)/g)].map(
    (match) => match[1],
  );
  return [...new Set(slugs)].filter((slug) => slug !== selfSlug);
}

export interface SurveySibling {
  slug: string;
  title: string;
  published: boolean;
  surveyIds?: readonly string[];
}

interface Options {
  slug: string;
  /** 指標とタグの一致で選んだ候補 (本文のリンク分だけ多めに渡す) */
  candidates: readonly ContentRecommendation[];
  linkedSlugs: readonly string[];
  articles: readonly SurveySibling[];
  surveyIds: readonly string[];
  hrefOf: (slug: string) => string;
  limit: number;
}

/**
 * 1. 本文が既にリンクしている記事は外し、次に読む行き先を重ねない。非公開の記事は出さない。
 * 2. 指標もタグも一致する記事が無いときは、同じ出典調査の記事 (同じ指標の定義・年で別の地域を扱う連載など) を、
 *    slug の並びで今の記事の次から出す。先頭から出すと、並びの後ろの記事がどこからもリンクされない。
 */
export function selectBlogRelated({ slug, candidates, linkedSlugs, articles, surveyIds, hrefOf, limit }: Options): ContentRecommendation[] {
  const linked = new Set(linkedSlugs);
  const published = new Set(articles.filter((article) => article.published).map((article) => article.slug));
  const picked = candidates.filter((item) => item.key !== slug && published.has(item.key) && !linked.has(item.key));
  if (picked.length > 0) return picked.slice(0, limit);

  const wanted = new Set(surveyIds);
  const siblings = articles
    .filter((article) => article.published && article.surveyIds?.some((id) => wanted.has(id)))
    .sort((a, b) => a.slug.localeCompare(b.slug));
  const following = [
    ...siblings.filter((article) => article.slug.localeCompare(slug) > 0),
    ...siblings.filter((article) => article.slug.localeCompare(slug) < 0),
  ];
  return following
    .filter((article) => !linked.has(article.slug))
    .slice(0, limit)
    .map((article) => ({
      id: `blog:${article.slug}`,
      kind: 'blog',
      key: article.slug,
      title: article.title,
      href: hrefOf(article.slug),
      published: true,
      relation: 'sharedMetric' as const,
      reason: '同じ調査を使う記事',
    }));
}
