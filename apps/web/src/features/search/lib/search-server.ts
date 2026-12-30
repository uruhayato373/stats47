import "server-only";

/**
 * サーバーサイド検索ユーティリティ
 *
 * ビルド時に生成された search-index.json を静的アセットから読み、
 * Server Component から MiniSearch 検索を実行する。
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { getCloudflareContext } from "@opennextjs/cloudflare";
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

// 絞り込みの選択肢は小さい (約 50KB) のでビルド時に同梱する
// eslint-disable-next-line @typescript-eslint/no-require-imports
const searchIndexMetaJson = require("../../../../public/search-index-meta.json");

/**
 * 索引は記事の数だけ大きくなる (2026-12-30 で 9.4MB) ので、Worker に同梱しない。
 * 同梱していたため、Worker が Cloudflare の上限 (展開後 64MiB) を超えて配備できなかった。
 * 自ドメインの URL を fetch すると Workers では解決できないので、ASSETS binding から読む。
 * binding の無い next dev / next start では public/ のファイルを読む。
 */
async function readSearchIndexJson(): Promise<Parameters<typeof MiniSearch.loadJS>[0]> {
  const assets =
    process.env.NODE_ENV === "production"
      ? await getCloudflareContext<{ ASSETS?: { fetch(input: URL): Promise<Response> } }>({ async: true })
          .then(({ env }) => env.ASSETS)
          .catch(() => undefined)
      : undefined;
  if (!assets) return JSON.parse(await readFile(path.join(process.cwd(), "public/search-index.json"), "utf8"));
  const response = await assets.fetch(new URL("https://assets.local/search-index.json"));
  if (!response.ok) throw new Error(`search-index.json を読めない: HTTP ${response.status}`);
  return response.json();
}

// Module-level cache is intentional here.
// MiniSearch instances contain tokenizer closures and are NOT JSON-serializable,
// so Next.js `unstable_cache` (requires serializable return values) cannot be used.
// This caches the deserialized search index — a static, deploy-time artifact
// from `public/search-index.json` (not R2 data) — so it is deserialized only once
// per Worker isolate. Safe because the index is immutable within a deployment.
// 読み込み中の Promise は保存しない (Workers では別のリクエストの I/O を待つと止まりうる)。
let cachedInstance: MiniSearch<SearchDocument> | null = null;

async function getServerSearchInstance(): Promise<MiniSearch<SearchDocument>> {
  cachedInstance ??= MiniSearch.loadJS(await readSearchIndexJson(), {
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
export async function searchDocumentsServer(
  query: string,
  options?: SearchOptions
): Promise<SearchResponse> {
  if (!query.trim()) {
    return { results: [], total: 0, query, options };
  }

  const response = searchIndex(await getServerSearchInstance(), query, options, lookupSearchAreas);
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
