/**
 * 検索ページ（Server Component）
 *
 * URL パラメータ ?q= が存在する場合、サーバーサイドで検索を実行し
 * 結果を HTML に含める。検索と絞り込みの操作は URL を進めるだけで、結果は常にここが URL から作る。
 */
import Link from "@/components/atoms/SiteLink";
import { PageShell, PageHeader } from "@/components/layout";

import { SearchPageClient, type ContentType, type SearchFilterState } from "@/features/search";
import { financeGuideResult, getSearchIndexMeta, searchDocumentsServer } from "@/features/search/server";

import { generateOGMetadata } from "@/lib/metadata/og-generator";
import { formatOgpTitle } from "@/lib/metadata/site-title";

import { DEFAULT_OGP_IMAGE_PATH } from "@/config/site";

import type { Metadata } from "next";

/** 検索結果数の summary 表示 */
function buildResultsSummary(
  query: string | undefined,
  resultsCount: number,
  hasAreas: boolean,
): string {
  if (!query) return "キーワードを入力して 1,800 以上のランキング・記事を横断検索できます。";
  if (resultsCount === 0 && hasAreas) return `「${query}」の地域のページがあります。`;
  if (resultsCount === 0) return `「${query}」に一致する結果は見つかりませんでした。`;
  return `「${query}」の検索結果 ${resultsCount} 件`;
}

// 検索インデックスはビルド時に static JSON として bundle 済み（D1 read なし）。
// searchParams が異なれば Next.js が per-request render に切替えるので force-dynamic は不要。

const searchTitle = "検索";
const searchDescription =
  "都道府県ランキング・ブログ記事をキーワードで検索。カテゴリやタグで絞り込みも可能です。";

export const metadata: Metadata = {
  title: searchTitle,
  description: searchDescription,
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
  ...generateOGMetadata({ title: formatOgpTitle(searchTitle), description: searchDescription, imageUrl: DEFAULT_OGP_IMAGE_PATH }),
};

interface PageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
    category?: string;
    tags?: string;
    year?: string;
    month?: string;
  }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q, type, category, tags, year, month } =
    await searchParams;

  const parsedType =
    type === "blog" || type === "ranking" || type === "municipality-ranking"
      ? (type as ContentType)
      : undefined;
  const isBlog = parsedType === "blog";
  const filters: SearchFilterState = {
    type: parsedType ?? "all",
    category: isBlog ? undefined : category,
    tags: isBlog && tags ? tags.split(",").filter(Boolean) : [],
    year: isBlog ? year : undefined,
    month: isBlog && year ? month : undefined,
  };

  const response = q ? searchDocumentsServer(q, { ...filters, type: parsedType }) : undefined;
  const results = response?.results ?? [];
  const areas = response?.areas ?? [];

  const filterMeta = getSearchIndexMeta();
  const guide = q && !parsedType && !category ? financeGuideResult(q) : null;

  return (
    <PageShell>
      <PageHeader
        title={q ? `「${q}」の検索結果` : "サイト内検索"}
        description={guide && !results.length ? "関連する地方財政講座があります。" : buildResultsSummary(q, results.length, areas.length > 0)}
        meta={guide && <Link className="text-primary underline underline-offset-4" href={guide.href}>{guide.title}</Link>}
      />

      <SearchPageClient
        results={results}
        areas={areas}
        ignoredYear={response?.ignoredYear}
        nearby={response?.nearby}
        query={q ?? ""}
        filters={filters}
        filterMeta={filterMeta}
      />
    </PageShell>
  );
}
