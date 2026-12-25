/**
 * 検索機能の型定義
 */
import type { SearchArea } from "../lib/search-intent";

/**
 * コンテンツタイプ
 */
export type ContentType = "blog" | "ranking" | "municipality-ranking";

/**
 * MiniSearch インデックス用ドキュメント型
 * インデックス生成スクリプトと search-server で共通利用する
 */
export interface SearchDocument {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  url: string;
  category?: string;
  categoryKey?: string;
  tags?: string[];
  subtitle?: string;
  latestYear?: string;
  publishedAt?: string;
  updatedAt?: string;
}

/**
 * 検索結果アイテム
 */
export interface SearchResult {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  url: string;
  category?: string;
  tags?: string[];
  subtitle?: string;
  latestYear?: string;
  score?: number;
  /** 検索語に地名があり、その県の順位のページへ直接進む結果の県名 */
  regionName?: string;
  /** 検索語のトークンを全部含むか (false = 一部だけに一致)。トークンが 1 つの検索では付けない */
  matchesAllTerms?: boolean;
  publishedAt?: string;
  updatedAt?: string;
}

/**
 * 検索オプション
 */
export interface SearchOptions {
  type?: ContentType;
  category?: string;
  tags?: string[];
  year?: string;
  month?: string;
  limit?: number;
  offset?: number;
}

/**
 * 検索レスポンス
 */
export interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
  options?: SearchOptions;
  /** 検索語の地名から直接開ける地域のページ */
  areas?: SearchArea[];
  /** 検索の条件に使わなかった年 */
  ignoredYear?: string;
  /** 絞り込みで 0 件になったとき、絞り込みを外すと見つかる結果 */
  nearby?: SearchResult[];
}

/**
 * フィルタ用カテゴリメタ（search-index-meta.json の categories 要素）
 */
export interface SearchCategoryMeta {
  categoryKey: string;
  categoryName: string;
}

/**
 * フィルタ用タグメタ（search-index-meta.json の blogTags 要素）
 */
export interface SearchTagMeta {
  tag: string;
  count: number;
}

/**
 * 検索インデックスメタ（search-index-meta.json の型）
 */
export interface SearchIndexMeta {
  categories: SearchCategoryMeta[];
  blogTags: SearchTagMeta[];
  blogYears: string[];
}
