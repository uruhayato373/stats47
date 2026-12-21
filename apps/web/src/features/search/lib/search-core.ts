import { tokenize } from "./tokenize";

import type {
  SearchDocument,
  SearchOptions,
  SearchResponse,
  SearchResult,
} from "../types/search.types";


export const STORE_FIELDS: string[] = [
  "id",
  "title",
  "description",
  "type",
  "url",
  "category",
  "categoryKey",
  "tags",
  "subtitle",
  "latestYear",
  "publishedAt",
  "updatedAt",
];

export const MINISEARCH_OPTIONS = {
  fields: ["title", "description"] as string[],
  searchOptions: {
    boost: { title: 3 },
    fuzzy: 0.2,
    prefix: true,
  },
};

type RawResult = SearchDocument & {
  score?: number;
  /** MiniSearch が返す、この結果に当たった検索語のトークン (小文字。前方一致・あいまい一致でも検索語側のトークン。2026-12-21 本番の索引で確認) */
  queryTerms?: string[];
  subtitle?: string;
  latestYear?: string;
  tags?: string[];
};

/**
 * 関連の低い結果を落とす下限 (最上位の点数に対する比)。SITE-SEARCH-PRECISION-01。
 * 本番の索引 (2026-12-21・6,594 件) で、0.2 は今の 1 位を外さず 0 件を作らない最も高い比だった
 * (「製造品出荷額 市区町村」1,894→13 件・「空き家 市区町村」829→77 件・「熊本 犯罪」26→7 件)。
 */
export const RELEVANCE_FLOOR_RATIO = 0.2;

/**
 * 検索語のトークン (重複を除く)。索引と同じ分かち書きを使い、MiniSearch の既定の processTerm と同じく小文字にそろえる
 * (結果の queryTerms は小文字で返る。「GDP」のままだと「gdp」と一致しない)
 */
function uniqueTokens(text: string): string[] {
  return [...new Set(tokenize(text).map((t) => t.toLowerCase()))];
}

/**
 * 1 つのトークンにしか当たらない結果が 1,000 件以上並ぶのを止める。並び順は変えない。
 * - トークンが 1 つの検索 (「人口」「子育て」) は何も落とさない (点数の差は関連の差ではなく題の長さの差)
 * - トークンが 2 つ以上なら、最上位の点数の RELEVANCE_FLOOR_RATIO 未満を落とす。ただし全部のトークンに当たった結果は残す
 * - 空白で区切った 2 語以上の検索は、少なくとも 1 語を丸ごと含む結果だけを残す (「市区町村」の「町村」だけに当たる結果を外す)
 */
export function filterLowRelevance<T extends { score?: number; queryTerms?: string[] }>(results: readonly T[], query: string): T[] {
  const tokens = uniqueTokens(query);
  if (tokens.length < 2 || results.length === 0) return [...results];

  const words = queryWords(query);
  const topScore = Math.max(...results.map((r) => r.score ?? 0));
  const floor = topScore * RELEVANCE_FLOOR_RATIO;

  return results.filter((r) => {
    const matched = new Set(r.queryTerms ?? []);
    if (tokens.every((t) => matched.has(t))) return true;
    if ((r.score ?? 0) < floor) return false;
    return words.length < 2 || words.some((word) => word.every((t) => matched.has(t)));
  });
}

/** 空白で区切った語ごとのトークン (トークンの無い語は除く) */
function queryWords(query: string): string[][] {
  return query.split(/\s+/).filter(Boolean).map(uniqueTokens).filter((w) => w.length > 0);
}

/**
 * 結果が検索語のトークンを全部含むか。トークンが 1 つの検索は undefined (一部一致が無い)。
 * 空白で区切った語のトークンの和は全体のトークンと同じなので、2 語以上の検索では「どの語も丸ごと含むか」と同じになる。
 * 「製造品出荷額 市区町村」で「製造品出荷額」だけに当たった結果を、画面で一部一致と示すのに使う
 */
export function matchesAllQueryTerms(queryTerms: readonly string[] | undefined, query: string): boolean | undefined {
  const tokens = uniqueTokens(query);
  // 当たった語の記録の無い結果は判定しない (一部一致と決めつけない)
  if (tokens.length < 2 || !queryTerms) return undefined;
  const matched = new Set(queryTerms);
  return tokens.every((t) => matched.has(t));
}

/** 題名と検索語を比べる形 (全角半角・大文字小文字・空白の違いを無くす) */
function normalizeTitle(text: string): string {
  return text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

/**
 * 一致の強さの順に並べ直す。1. 題名が検索語と同じ 2. 検索語のトークンを全部含む 3. 一部だけに一致。
 * 同じ段の中は MiniSearch の点数順のまま。
 * 点数だけだと「総人口」で「全国総人口に占める人口割合」が「総人口」のランキングより先に出ていた (2026-12-21 本番の索引)
 */
export function orderByMatchStrength<T extends { title: string; queryTerms?: string[] }>(results: readonly T[], query: string): T[] {
  const target = normalizeTitle(query);
  const strength = (r: T): number => {
    if (normalizeTitle(r.title) === target) return 0;
    return matchesAllQueryTerms(r.queryTerms, query) === false ? 2 : 1;
  };
  return results
    .map((r, index) => ({ r, index, s: strength(r) }))
    .sort((a, b) => a.s - b.s || a.index - b.index)
    .map(({ r }) => r);
}

/**
 * MiniSearch の生結果をフィルタリング・ページネーション・マッピングして SearchResponse を返す。
 * search-server が使う純粋な処理。
 */
export function buildSearchResponse(
  rawResults: unknown[],
  query: string,
  options?: SearchOptions,
): SearchResponse {
  let filtered = rawResults as RawResult[];

  if (options?.type) {
    filtered = filtered.filter((r) => r.type === options.type);
  }
  if (options?.category) {
    filtered = filtered.filter((r) => r.categoryKey === options.category);
  }
  if (options?.tags && options.tags.length > 0) {
    filtered = filtered.filter((r) => {
      if (!r.tags) return false;
      return options.tags!.some((t) => r.tags!.includes(t));
    });
  }
  if (options?.year) {
    filtered = filtered.filter(
      (r) => r.publishedAt?.slice(0, 4) === options.year,
    );
  }
  if (options?.month) {
    filtered = filtered.filter((r) => {
      if (!r.publishedAt) return false;
      return (
        String(Number.parseInt(r.publishedAt.slice(5, 7), 10)) === options.month
      );
    });
  }

  // 絞り込みの後に当てる (種別を選んだとき、その種別の中の最上位を基準にする)
  filtered = orderByMatchStrength(filterLowRelevance(filtered, query), query);

  const limit = options?.limit ?? filtered.length;
  const offset = options?.offset ?? 0;
  const paginated = filtered.slice(offset, offset + limit);

  const results: SearchResult[] = paginated.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    type: r.type,
    url: r.url,
    category: r.category,
    tags: r.tags,
    subtitle: r.subtitle,
    latestYear: r.latestYear,
    score: r.score,
    matchesAllTerms: matchesAllQueryTerms(r.queryTerms, query),
    publishedAt: r.publishedAt,
    updatedAt: r.updatedAt,
  }));

  return { results, total: filtered.length, query, options };
}
