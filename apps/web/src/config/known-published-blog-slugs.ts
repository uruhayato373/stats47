import { SITEMAP_BLOG_ENTRIES } from './sitemap-blog-entries';

/**
 * この版のサイトが開ける記事。middleware はここに無い `/blog/<slug>` へ 410 を返す。
 *
 * 記事の一覧・検索・関連記事も同じ集合で絞る。R2 の記事一覧 (app/blog/all.json) はデプロイより先に
 * 新しくなることがあり、絞らないと開けない記事へのリンクが並ぶ (2026-12-30 に /blog の 28 件中 24 件)。
 */
export const KNOWN_PUBLISHED_BLOG_SLUGS: ReadonlySet<string> = new Set(
  SITEMAP_BLOG_ENTRIES.map(({ slug }) => slug)
);
