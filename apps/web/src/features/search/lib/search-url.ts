import type { ContentType } from "../types";

/** 検索ページの絞り込み。URL が正本で、画面はここから描く */
export interface SearchFilterState {
  type: ContentType | "all";
  category?: string;
  tags: string[];
  year?: string;
  month?: string;
}

export const EMPTY_SEARCH_FILTERS: SearchFilterState = { type: "all", tags: [] };

/** 種別を替える。替えた先に無い絞り込み (ブログのタグ・年月、ランキングのカテゴリ) は外す */
export function withSearchType(filters: SearchFilterState, type: SearchFilterState["type"]): SearchFilterState {
  if (type === "blog") return { ...filters, type, category: undefined };
  return { type, category: filters.category, tags: [] };
}

export function toggleSearchTag(filters: SearchFilterState, tag: string): SearchFilterState {
  const tags = filters.tags.includes(tag) ? filters.tags.filter((t) => t !== tag) : [...filters.tags, tag];
  return { ...filters, tags };
}

/** 検索語と絞り込みを検索ページの URL にする。種別に合わない絞り込みと、年の無い月は書かない */
export function buildSearchUrl(query: string, filters: SearchFilterState): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.type === "blog") {
    if (filters.tags.length > 0) params.set("tags", filters.tags.join(","));
    if (filters.year) params.set("year", filters.year);
    if (filters.year && filters.month) params.set("month", filters.month);
  } else if (filters.category) {
    params.set("category", filters.category);
  }
  const search = params.toString();
  return search ? `/search?${search}` : "/search";
}
