import { parseSearchIntent, type AreaLookup, type SearchIntent, type SearchWord } from "./search-intent";

import type {
  ContentType,
  SearchDocument,
  SearchOptions,
  SearchResponse,
  SearchResult,
} from "../types/search.types";
import type MiniSearch from "minisearch";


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

/** 地名と単位の語は、題の一致より弱く効かせる (「東京」が題にあるだけの記事を、探している統計より上に出さない) */
const CONTEXT_TERM_BOOST = 0.5;
/** 統計での呼び名に言い換えた語は、読者が打った語より少し弱くする */
const ALTERNATIVE_TERM_BOOST = 0.9;
/** 「一人暮らし 家賃」の一人暮らしのように、対象を絞る語 */
const MODIFIER_TERM_BOOST = 0.3;

/** 検索語の分解から、MiniSearch に渡す文字列と語ごとの重みを作る */
export function buildIndexQuery(intent: SearchIntent): { text: string; boostTerm: (term: string) => number } {
  const boosts = new Map<string, number>();
  const hasSubject = intent.words.some((word) => word.kind === "topic" && !word.modifier);
  for (const word of intent.words) {
    word.alternatives.forEach((tokens, index) => {
      let boost = index === 0 ? 1 : ALTERNATIVE_TERM_BOOST;
      if (word.kind !== "topic") boost = CONTEXT_TERM_BOOST;
      else if (word.modifier && hasSubject) boost = MODIFIER_TERM_BOOST;
      for (const token of tokens) boosts.set(token, Math.max(boosts.get(token) ?? 0, boost));
    });
  }
  // 地名だけの検索では地名そのものが探している語になる
  const onlyContext = intent.words.every((word) => word.kind !== "topic");
  return { text: [...boosts.keys()].join(" "), boostTerm: (term) => (onlyContext ? 1 : (boosts.get(term) ?? 1)) };
}

type MatchTarget = { type?: ContentType; queryTerms?: readonly string[] };

/** 結果がその語を満たすか */
function satisfies(result: MatchTarget, word: SearchWord): boolean {
  if (word.kind === "year") return true;
  // ランキングは全都道府県・全市区町村の値を持つので、題に地名が無くてもその地域の答えがある
  if (word.kind === "scope" && result.type === "municipality-ranking") return true;
  if (word.kind === "area" && result.type === "municipality-ranking") return true;
  if (word.kind === "area" && word.areaLevel === "prefecture" && result.type === "ranking") return true;
  const matched = new Set(result.queryTerms ?? []);
  return word.alternatives.some((tokens) => tokens.length > 0 && tokens.every((t) => matched.has(t)));
}

/** 地名・単位だけの検索では、ランキングを「全部の地域を持つ」として通さない (全件が一致になってしまう) */
function satisfiesIntent(result: MatchTarget, intent: SearchIntent, word: SearchWord): boolean {
  return satisfies(intent.words.some((w) => w.kind === "topic") ? result : { queryTerms: result.queryTerms }, word);
}

function missingWords(result: MatchTarget, intent: SearchIntent): number {
  return intent.words.filter((word) => !satisfiesIntent(result, intent, word)).length;
}

/** 探している統計の語 (地名・単位・年と「一人暮らし」のような限定を除く) */
const isSubject = (word: SearchWord) => word.kind === "topic" && !word.modifier;

/** 題か副題に、その語の言い方のどれかが入っているか */
function titleHas(result: { title: string; subtitle?: string }, word: SearchWord): boolean {
  const title = normalizeTitle(`${result.title} ${result.subtitle ?? ""}`);
  return word.names.some(
    (name, i) => title.includes(normalizeTitle(name)) || (word.alternatives[i].length > 0 && word.alternatives[i].every((t) => title.includes(t))),
  );
}

/**
 * 並べ順の段 (小さいほど前)。左から順に比べる。
 * 1. 探している統計の語を満たさない数 2. その語が題・副題に無く、説明でしか触れていない数 3. 地名・単位・限定の語を満たさない数
 * 2 が無いと、説明に「家賃」「東京」「一人暮らし」が全部ある別の話題の記事が、家賃の統計より上に出る
 */
function matchTier(result: MatchTarget & { title: string; subtitle?: string }, intent: SearchIntent): [number, number, number] {
  const missing = intent.words.filter((word) => !satisfiesIntent(result, intent, word));
  const missingSubjects = missing.filter(isSubject).length;
  const onlyInDescription = intent.words.filter((word) => isSubject(word) && !missing.includes(word) && !titleHas(result, word)).length;
  return [missingSubjects, onlyInDescription, missing.length - missingSubjects];
}

/** 言い換えも空白も無い、トークン 1 つの検索か (一部一致が無い) */
function isSingleToken(intent: SearchIntent): boolean {
  return intent.words.length === 1 && intent.words[0].alternatives[0].length < 2;
}

/**
 * 1 つのトークンにしか当たらない結果が 1,000 件以上並ぶのを止める。並び順は変えない。
 * - トークンが 1 つの検索 (「人口」「子育て」) は何も落とさない (点数の差は関連の差ではなく題の長さの差)
 * - 全部の語を満たす結果は点数が低くても残す
 * - それ以外は、最上位の点数の RELEVANCE_FLOOR_RATIO 未満と、探している統計の語 (topic) を 1 つも満たさない結果を落とす
 *   (「熊本 犯罪」で県名だけに当たる食文化の記事、「製造品出荷額 市区町村」で単位だけに当たる別の統計を外す)
 */
export function filterLowRelevance<T extends MatchTarget & { score?: number }>(
  results: readonly T[],
  query: string,
  intent: SearchIntent = parseSearchIntent(query),
): T[] {
  if (results.length === 0 || intent.words.length === 0) return [...results];
  // 言い換えの一部 (「総人口」の「総」) だけに当たった結果は、1 語の検索でも外す
  if (isSingleToken(intent)) return results.filter((r) => !r.queryTerms || satisfies(r, intent.words[0]));

  const floor = Math.max(...results.map((r) => r.score ?? 0)) * RELEVANCE_FLOOR_RATIO;
  const topics = intent.words.filter((word) => word.kind === "topic");

  return results.filter((r) => {
    if (missingWords(r, intent) === 0) return true;
    if ((r.score ?? 0) < floor || topics.length === 0) return false;
    return intent.words.length < 2 || topics.some((word) => satisfies(r, word));
  });
}

/**
 * 結果が検索語を全部満たすか。トークンが 1 つの検索は undefined (一部一致が無い)。
 * 「製造品出荷額 市区町村」で「製造品出荷額」だけに当たった結果を、画面で一部一致と示すのに使う
 */
export function matchesAllQueryTerms(
  queryTerms: readonly string[] | undefined,
  query: string,
  type?: ContentType,
  intent: SearchIntent = parseSearchIntent(query),
): boolean | undefined {
  // 当たった語の記録の無い結果は判定しない (一部一致と決めつけない)
  if (isSingleToken(intent) || intent.words.length === 0 || !queryTerms) return undefined;
  return missingWords({ type, queryTerms }, intent) === 0;
}

/** 題名と検索語を比べる形 (全角半角・大文字小文字・空白の違いを無くす) */
function normalizeTitle(text: string): string {
  return text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

/** 指標そのもの (総額・総数) か。「1事業所当たり」「女」のような派生と分ける */
const BASE_SUBTITLE = /^(?:総額|総数)$/;
const isBaseMetric = (subtitle: string | undefined) => !subtitle || BASE_SUBTITLE.test(subtitle);

/**
 * 一致の強さの順に並べ直す。満たさない語の少ない順 (matchTier) で、同じ段では題名が検索語と同じものを先にする。
 * 同じ段の中は MiniSearch の点数順のまま。ただし同じ題・同じ種別の指標が並ぶときは、総額・総数を派生 (1事業所当たりなど) より先にする。
 * 点数だけだと「総人口」で「全国総人口に占める人口割合」が「総人口」のランキングより先に出ていた (2026-12-21 本番の索引)
 */
export function orderByMatchStrength<T extends MatchTarget & { title: string; subtitle?: string }>(
  results: readonly T[],
  query: string,
  intent: SearchIntent = parseSearchIntent(query),
): T[] {
  const target = normalizeTitle(query);
  // 題が「探している統計の名前」そのもの (地名・単位・年は除いて比べる。「人口」は総人口、「犯罪」は刑法犯認知件数)
  const topics = intent.words.filter((word) => word.kind === "topic");
  const titles = new Set([target, ...(topics.length === 1 ? topics[0].names.map(normalizeTitle) : [])]);
  const single = isSingleToken(intent) || intent.words.length === 0;
  // 同じ段の中では、題が統計の名前そのものの結果を先にする
  const strength = (r: T): number[] => [
    ...(single || !r.queryTerms ? [0, 0, 0] : matchTier(r, intent)),
    titles.has(normalizeTitle(r.title)) ? 0 : 1,
  ];
  const compare = (a: number[], b: number[]) => a.map((value, i) => value - b[i]).find((diff) => diff !== 0) ?? 0;
  const ordered = results
    .map((r, index) => ({ r, index, s: strength(r) }))
    .sort((a, b) => compare(a.s, b.s) || a.index - b.index);

  // 同じ題の組の中だけで入れ替える (組の占める位置は変えない)。副題の語で探しているときは点数順のまま
  const groups = new Map<string, number[]>();
  ordered.forEach(({ r, s }, position) => {
    const key = `${s.join()}|${r.type}|${r.title}`;
    groups.set(key, [...(groups.get(key) ?? []), position]);
  });
  const output = ordered.map(({ r }) => r);
  for (const positions of groups.values()) {
    const members = positions.map((position) => output[position]);
    if (members.some((r) => !isBaseMetric(r.subtitle) && target.includes(normalizeTitle(r.subtitle ?? "")))) continue;
    const sorted = [...members.filter((r) => isBaseMetric(r.subtitle)), ...members.filter((r) => !isBaseMetric(r.subtitle))];
    positions.forEach((position, i) => {
      output[position] = sorted[i];
    });
  }
  return output;
}

/**
 * MiniSearch の生結果をフィルタリング・ページネーション・マッピングして SearchResponse を返す。
 * search-server が使う純粋な処理。
 */
export function buildSearchResponse(
  rawResults: unknown[],
  query: string,
  options?: SearchOptions,
  intent: SearchIntent = parseSearchIntent(query),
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
  filtered = orderByMatchStrength(filterLowRelevance(filtered, query, intent), query, intent);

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
    matchesAllTerms: matchesAllQueryTerms(r.queryTerms, query, r.type, intent),
    publishedAt: r.publishedAt,
    updatedAt: r.updatedAt,
  }));

  return { results, total: filtered.length, query, options, areas: intent.areas, ignoredYear: intent.ignoredYear };
}

/** 絞り込みを外した結果を出す上限 */
const NEARBY_LIMIT = 5;

/**
 * 索引を引いて結果にする。画面 (search-server) と固定の検索語の試験が同じ経路を通る。
 * 種別などの絞り込みで 0 件になったときは、絞り込みを外せば見つかる結果を分けて返す (一致した結果には混ぜない)
 */
export function searchIndex(
  index: MiniSearch<SearchDocument>,
  query: string,
  options?: SearchOptions,
  lookupArea?: AreaLookup,
): SearchResponse {
  const intent = parseSearchIntent(query, lookupArea);
  const { text, boostTerm } = buildIndexQuery(intent);
  const raw = index.search(text, { ...MINISEARCH_OPTIONS.searchOptions, boostTerm });
  const response = buildSearchResponse(raw, query, options, intent);
  if (response.results.length > 0) return response;
  return { ...response, nearby: buildSearchResponse(raw, query, { limit: NEARBY_LIMIT }, intent).results };
}
