import "server-only";

/**
 * サーバーサイド検索ユーティリティ
 *
 * ビルド時に生成された search-index.json を静的インポートし、
 * Server Component から MiniSearch 検索を実行する。
 */
import { hrefFor } from "@stats47/data-configs/content/href";
import { isMunicipalityPrefectureRankingPage } from "@stats47/data-configs/geo-scope";
import MiniSearch from "minisearch";

import { lookupMunicipalitiesByStem, lookupSearchAreas } from "./search-areas";
import { MINISEARCH_OPTIONS, searchIndex, STORE_FIELDS } from "./search-core";
import { tokenize } from "./tokenize";

import type {
  SearchDocument,
  SearchIndexMeta,
  SearchOptions,
  SearchResponse,
  SearchResult,
} from "../types/search.types";

// Static imports — bundled at build time
 
// eslint-disable-next-line @typescript-eslint/no-require-imports
const searchIndexMetaJson = require("../../../../public/search-index-meta.json");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const searchIndexJson = require("../../../../public/search-index.json");

// Module-level cache is intentional here.
// MiniSearch instances contain tokenizer closures and are NOT JSON-serializable,
// so Next.js `unstable_cache` (requires serializable return values) cannot be used.
// This caches the deserialized search index — a static, deploy-time artifact
// from `public/search-index.json` (not R2 data) — so it is deserialized only once
// per Worker isolate. Safe because the index is immutable within a deployment.
let cachedInstance: MiniSearch<SearchDocument> | null = null;

function getServerSearchInstance(): MiniSearch<SearchDocument> {
  if (cachedInstance) return cachedInstance;
  cachedInstance = MiniSearch.loadJS(searchIndexJson, {
    ...MINISEARCH_OPTIONS,
    storeFields: STORE_FIELDS,
    tokenize,
  });
  return cachedInstance;
}

const MUNICIPALITY_RANKING_ID = "municipality-ranking_";

/**
 * 「熊本 犯罪」「豊田市 製造品出荷額」では、市区町村ランキングを全国版でなくその県の県内ランキングへ進める。
 * 県が 1 つに決まり、県内ランキングを公開している指標だけ (公開していない組へ送ると 410 になる)
 */
function toRegionalResult(result: SearchResult, areas: SearchResponse["areas"]): SearchResult {
  if (result.type !== "municipality-ranking" || !areas || new Set(areas.map((a) => a.prefectureCode)).size !== 1) return result;
  const { prefectureCode: prefCode, prefectureName } = areas[0];
  const rankingKey = result.id.slice(MUNICIPALITY_RANKING_ID.length);
  if (!isMunicipalityPrefectureRankingPage(rankingKey, prefCode)) return result;
  return { ...result, url: hrefFor("municipality-pref-ranking", { rankingKey, prefCode }), regionName: prefectureName };
}

/**
 * サーバーサイドでドキュメントを検索する
 */
export function searchDocumentsServer(
  query: string,
  options?: SearchOptions
): SearchResponse {
  if (!query.trim()) {
    return { results: [], total: 0, query, options };
  }

  const response = searchIndex(getServerSearchInstance(), query, options, lookupSearchAreas);
  if (response.results.length === 0 && !response.nearby?.length && !response.areas?.length) {
    return { ...response, areas: lookupMunicipalitiesByStem(query.trim()) };
  }
  return { ...response, results: response.results.map((result) => toRegionalResult(result, response.areas)) };
}

/**
 * フィルタ用メタデータを取得する
 */
export function getSearchIndexMeta(): SearchIndexMeta {
  return searchIndexMetaJson as SearchIndexMeta;
}
