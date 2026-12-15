"use client";

import { useEffect, useOptimistic, useRef, useTransition } from "react";

import { useRouter } from "next/navigation";

import { Skeleton } from "@stats47/components/atoms/ui/skeleton";

import { PanelGrid } from "@/components/layout";

import { FooterAdSlot } from "@/features/ads";

import { trackSearch, trackSearchNoResults } from "@/lib/analytics/events";

import { buildSearchUrl, toggleSearchTag, withSearchType, type SearchFilterState } from "../lib/search-url";

import { SearchFilters } from "./SearchFilters";
import { SearchInput } from "./SearchInput";
import { SearchResults } from "./SearchResults";

import type { SearchIndexMeta, SearchResult } from "../types";

interface SearchPageClientProps {
  /** URL の検索語と絞り込みでサーバーが検索した結果 */
  results: SearchResult[];
  query: string;
  filters: SearchFilterState;
  filterMeta: SearchIndexMeta;
}

/**
 * 検索語と絞り込みの正本は URL。操作は URL を進めるだけで、結果・件数・見出しはサーバーが URL から描き直す。
 * 直接開いたとき・最初の絞り込み・戻る・進むが同じ経路を通る (SEARCH-FILTER-SYNC-01)。
 */
export function SearchPageClient({ results, query, filters: urlFilters, filterMeta }: SearchPageClientProps) {
  const router = useRouter();
  const [isSearching, startTransition] = useTransition();
  // 遷移が終わるまでの間も、選んだ項目をすぐ選択済みに見せる
  const [filters, setOptimisticFilters] = useOptimistic(urlFilters);
  const submittedQuery = useRef<string | null>(null);

  const navigate = (nextQuery: string, nextFilters: SearchFilterState) => {
    startTransition(() => {
      setOptimisticFilters(nextFilters);
      router.push(buildSearchUrl(nextQuery, nextFilters), { scroll: false });
    });
  };
  const applyFilters = (next: SearchFilterState) => navigate(query, next);

  const handleSearch = (nextQuery: string) => {
    if (nextQuery === query) return;
    submittedQuery.current = nextQuery || null;
    navigate(nextQuery, filters);
  };

  // 検索欄からの検索は結果の件数が決まってから記録する (上部の検索欄は SiteHeader が送信時に記録する)
  useEffect(() => {
    if (submittedQuery.current === query) trackSearch({ searchTerm: query, resultsCount: results.length });
    submittedQuery.current = null;
    if (query && results.length === 0) trackSearchNoResults({ searchTerm: query });
    // 検索語が替わったときに 1 回だけ記録する (絞り込みの変更は検索の回数に数えない)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // 本文の線の格子の中に、結果の列と絞り込みの列を 2 列の格子で置く。結果の列は検索欄・件数・各結果・広告を
  // それぞれ 1 セルにする (パネルと文章を 1 つのセルに混ぜると文章が線に接する)
  return (
    <PanelGrid className="md:grid-cols-[1fr_240px]">
      {/* メインコンテンツ: 検索と結果 */}
      <PanelGrid className="min-h-[400px] content-start">
        <div>
          {/* key: 戻る・進むで検索語が替わったとき、入力欄も URL の検索語に戻す */}
          <SearchInput
            key={query}
            onSearch={handleSearch}
            placeholder="ランキング・ブログ記事を検索..."
            defaultValue={query}
          />
        </div>

        {isSearching ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <SearchResults results={results} query={query} />
        )}

        {!isSearching && results.length > 0 && <FooterAdSlot />}
      </PanelGrid>

      {/* 右サイドバー: フィルター */}
      <div className="md:order-last order-first">
        <SearchFilters
          selectedType={filters.type}
          selectedCategory={filters.category}
          selectedTags={filters.tags}
          selectedYear={filters.year}
          selectedMonth={filters.month}
          onTypeChange={(type) => applyFilters(withSearchType(filters, type))}
          onCategoryChange={(category) => applyFilters({ ...filters, category })}
          onTagToggle={(tag) => applyFilters(toggleSearchTag(filters, tag))}
          onYearChange={(year) => applyFilters({ ...filters, year, month: year ? filters.month : undefined })}
          onMonthChange={(month) => applyFilters({ ...filters, month })}
          onClearBlogFilters={() => applyFilters({ type: "blog", tags: [] })}
          categories={filterMeta.categories}
          blogTags={filterMeta.blogTags}
          blogYears={filterMeta.blogYears}
        />
      </div>
    </PanelGrid>
  );
}
