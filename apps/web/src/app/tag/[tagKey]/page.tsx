import { notFound } from 'next/navigation';

import { hrefFor } from '@stats47/data-configs/content/href';
import { normalizeUnitsInText } from "@stats47/data-configs/unit";

import Link from '@/components/atoms/SiteLink';
import { PageShell, PageHeader, Breadcrumbs, PanelGrid } from '@/components/layout';
import { RailLinksCard } from '@/components/rail';
import { SurfaceCard } from '@/components/surface';

import { AdRow, composeAdRows } from '@/features/ads';
import { formatCardDate } from '@/features/blog/listing';
import {
  listAllTagsWithCount,
  listAllUniqueTags,
  listArticleSummariesByTagKey,
} from '@/features/blog/server';

import { HUB_INCONTENT } from '@/lib/google-adsense';
import { MIN_INDEXABLE_TAG_ARTICLES } from '@/lib/url-policy';

import type { Metadata } from 'next';

export async function generateStaticParams() {
  const tagKeys = await listAllUniqueTags().catch(() => []);
  return tagKeys.map((tagKey) => ({ tagKey }));
}

/**
 * URL セグメントの tagKey を、記事データ側のキー (日本語生文字列) に揃える。
 *
 * ★ここを間違えると全タグページが 404 になる。params は非 ASCII タグでは
 * percent-encoded (`%E5%AE%B6...`) で渡るため、そのまま
 * `listArticleSummariesByTagKey` に投げると `t.tagKey === "家計調査"` に一致せず
 * 記事 0 本 → notFound() に落ちる (2026-07-24 実測)。
 * 既にデコード済みの文字列を渡された場合 (% を含まない) は no-op、
 * 不正な % シーケンスでも例外を投げず原文を返す。
 */
function decodeTagKey(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

interface PageProps {
  params: Promise<{ tagKey: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { tagKey } = await params;
  const tag = decodeTagKey(tagKey);

  // sitemap と同じ閾値未満のタグは thin content として noindex。
  // 0 本の場合はページ本体で notFound() が呼ばれる。
  const articles = await listArticleSummariesByTagKey(
    tag,
    MIN_INDEXABLE_TAG_ARTICLES
  );
  const indexable = articles.length >= MIN_INDEXABLE_TAG_ARTICLES;

  const title = `「${tag}」タグの記事一覧`;
  const description = `「${tag}」タグが付いた都道府県統計ブログの記事一覧。`;

  return {
    title,
    description,
    alternates: {
      canonical: hrefFor('tag', { tagKey }),
    },
    robots: indexable ? 'index, follow' : 'noindex, follow',
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description,
    },
  };
}

export default async function TagArticlesPage({ params }: PageProps) {
  const { tagKey } = await params;
  const tag = decodeTagKey(tagKey);
  const articles = await listArticleSummariesByTagKey(tag, 50);

  if (articles.length === 0) {
    notFound();
  }

  // 索引の対象のタグ (サイトマップと同じ基準) どうしを結ぶ。タグのページからほかのタグへのリンクが無く、
  // 一覧 (/blog/tags) の 900 件のリンクの中にしか入口が無かった (2026-12-12)
  const otherTags = (await listAllTagsWithCount().catch(() => [])).filter(
    (t) => t.count >= MIN_INDEXABLE_TAG_ARTICLES && t.tagKey !== tag
  );

  // 広告の段: AdSense 1 つを本文の幅いっぱい (上限 580px) に出す (2026-11-12 オーナー決定でアフィリエイトを止め、PR を外した)
  const [rowCells] = composeAdRows([['adsense']], [HUB_INCONTENT], []);
  return (
    <PageShell>
      <Breadcrumbs
        items={[
          { label: 'ホーム', href: '/' },
          { label: 'ブログ', href: '/blog' },
          { label: 'タグ一覧', href: '/blog/tags' },
          { label: tag },
        ]}
      />

      <PageHeader
        title={`「${tag}」タグの記事一覧`}
      />

      <PanelGrid className="grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => {
          // 並び順の基準 (公開日) を各カードに出す (HUB-LIST-FINDABILITY-01。日付が無く並び順が分からなかった)
          const publishedDate = formatCardDate(article.publishedAt);
          return (
          <Link
            key={article.slug}
            href={hrefFor('blog', { slug: article.slug })}
            className="group block h-full"
          >
            <SurfaceCard className="flex h-full flex-col transition-colors hover:border-primary/50 hover:shadow-md">
              {/* カード下部に続く情報が無いので区切り線は引かない (2026-10-04 週次 UI 検査) */}
              <div className="flex flex-col items-start gap-2 px-4 py-3">
                <h3 className="text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
                  {normalizeUnitsInText(article.title)}
                </h3>
                {article.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {normalizeUnitsInText(article.description)}
                  </p>
                )}
                {publishedDate && (
                  <p className="text-xs text-muted-foreground">
                    <time dateTime={article.publishedAt ?? undefined}>公開 {publishedDate}</time>
                  </p>
                )}
              </div>
            </SurfaceCard>
          </Link>
          );
        })}
      </PanelGrid>

      {otherTags.length > 0 && (
        <div className="mt-8">
          <RailLinksCard
            title="ほかのタグ"
            items={otherTags.map((t) => ({
              id: t.tagKey,
              label: t.tag,
              href: hrefFor('tag', { tagKey: t.tagKey }),
            }))}
            trackingSurface="tag_related"
          />
        </div>
      )}

      {/* 記事内広告（一覧グリッド後。slotId 未発行の間は非表示） */}
      {/*
              記事内広告は置かない。この面は単一の記事グリッドしか無く、直後の
              ネイティブアフィリエイトは在庫ゼロで消えるため、置くとアフィリ在庫が
              無い日にフッター広告と隣接して広告 2 連になる (2026-07-29 是正)。
            */}
      {/* ネイティブアフィリエイト (D Phase 4) */}
      {rowCells.length > 0 && (
        <div className="mt-10">
          <AdRow cells={rowCells} position="tag-row-1" trackingCategory={`tag-${tagKey}`} wide />
        </div>
      )}

    </PageShell>
  );
}
