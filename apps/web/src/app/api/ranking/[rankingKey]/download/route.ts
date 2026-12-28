import { NextRequest, NextResponse } from "next/server";

import { hrefFor } from "@stats47/data-configs/content/href";
import { CAPITAL_CITY_SCOPE } from "@stats47/ranking";
import {
  buildAllBasesCsv,
  buildSingleSeriesCsv,
  getRankingDownloadSeries,
  readRankingItemFromR2,
} from "@stats47/ranking/server";
import { isOk } from "@stats47/types";
import { readPrefectureFeatures } from "@stats47/visualization/server";


import { DOWNLOAD_DATA_CACHE_HEADERS, NO_STORE_CACHE_HEADERS } from "@/lib/cache-policy";
import { buildMapGeoJson, buildMapKml } from "@/lib/download/build-map-download";
import { rankingAreaScope, withScopedAreaNames } from "@/lib/ranking-area-scope";
import { getRankingRetirementResponse } from "@/lib/ranking-retirement-response";

/**
 * ランキングデータ ダウンロード API
 *
 * GET /api/ranking/[rankingKey]/download?format=csv&basis=original&encoding=utf8
 *
 * R2 観測値からオンザフライで CSV / JSON を生成して stream する (完全DBレス・事前 bake なし)。
 * 全 metric を事前生成すると 1GB 超 / 2 万ファイル超の R2 肥大化になるため、都度生成に統一
 * (Phase 6 で削除した事前 bake exporter を復活させない方針、2026-06-01)。
 * Cloudflare Workers Cache は `Cloudflare-CDN-Cache-Control` で結果をedgeキャッシュする。
 *
 * パラメータは全て whitelist 検証で path injection を防ぐ。
 *
 * @param format    csv | json | kml | geojson
 *                  (kml / geojson は最新年の値を都道府県の境界に結合した地図用。basis は単一のみ)
 * @param basis     original | per_population | per_area | all-bases | 元指標の「計算方法」に登録した別の指標のキー
 *                  (省略時は original。登録の無いキーは 400)
 * @param encoding  utf8 | sjis (CSV のみ。JSON は常に utf8)
 */

const ALLOWED_FORMATS = new Set(["csv", "json", "kml", "geojson"] as const);
const ALLOWED_BASES = new Set([
  "original",
  "per_population",
  "per_area",
  "all-bases",
] as const);
const ALLOWED_ENCODINGS = new Set(["utf8", "sjis"] as const);
// robots.txt はこの公開配布ルートだけ取得を許可する。検索結果は説明のあるランキングページへ。
const DOWNLOAD_ERROR_HEADERS = { ...NO_STORE_CACHE_HEADERS, "X-Robots-Tag": "noindex" };

/** R2 の一時的な読み取り失敗。データなし (404) や不正な指定 (400) と区別し、保存させない */
function temporarilyUnavailable(): NextResponse {
  return NextResponse.json(
    { error: "Data is temporarily unavailable. Please try again." },
    { status: 503, headers: { ...DOWNLOAD_ERROR_HEADERS, "Retry-After": "5" } },
  );
}

/** CSV の作成日を日本時間の暦日で書くためのずれ */
/** Shift_JIS に無く iconv が例外なしに「?」へ変える文字の置き換え (面積100km²あたり → 面積100km2あたり) */
const SJIS_SUBSTITUTES: Readonly<Record<string, string>> = { "²": "2", "³": "3", "〜": "～", "−": "－" };
const SJIS_UNMAPPABLE = new RegExp(`[${Object.keys(SJIS_SUBSTITUTES).join("")}]`, "g");

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

type Format = "csv" | "json" | "kml" | "geojson";
const MAP_FORMATS = new Set<Format>(["kml", "geojson"]);
type Encoding = "utf8" | "sjis";

function isFormat(v: string | null): v is Format {
  return v !== null && (ALLOWED_FORMATS as Set<string>).has(v);
}

function isEncoding(v: string | null): v is Encoding {
  return v !== null && (ALLOWED_ENCODINGS as Set<string>).has(v);
}

/** RFC 5987 形式の Content-Disposition (日本語ファイル名対応) */
function buildContentDisposition(filename: string): string {
  const encoded = encodeURIComponent(filename);
  return `attachment; filename="${filename.replace(/[^\w.-]/g, "_")}"; filename*=UTF-8''${encoded}`;
}

function buildFilename(
  rankingKey: string,
  basis: string,
  format: Format,
  encoding: Encoding,
): string {
  const basisSuffix = basis === "original" ? "" : `_${basis}`;
  const encSuffix = encoding === "sjis" ? "_sjis" : "";
  return `${rankingKey}${basisSuffix}${encSuffix}.${format}`;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ rankingKey: string }> },
) {
  const { rankingKey } = await params;
  const retirementResponse = getRankingRetirementResponse(req, rankingKey);
  if (retirementResponse) return retirementResponse;
  const sp = req.nextUrl.searchParams;

  const formatParam = sp.get("format");
  const basisParam = sp.get("basis") ?? "original";
  const encodingParam = sp.get("encoding") ?? "utf8";

  if (!isFormat(formatParam)) {
    return NextResponse.json(
      { error: "Invalid format. Expected csv, json, kml or geojson." },
      { status: 400, headers: DOWNLOAD_ERROR_HEADERS },
    );
  }
  // 画面の「計算方法」で選べる別の指標 (series) は、元指標の item に登録があるものだけ受け付ける
  const isFixedBasis = (ALLOWED_BASES as Set<string>).has(basisParam);
  const registeredItem = isFixedBasis ? null : await readRankingItemFromR2(rankingKey, "prefecture");
  if (registeredItem !== null && !isOk(registeredItem)) return temporarilyUnavailable();
  const isRegisteredSeries =
    registeredItem !== null &&
    (registeredItem.data?.calculation?.normalizationOptions ?? []).some(
      (option) => option.type === "series" && option.metric === basisParam,
    );
  if (!isFixedBasis && !isRegisteredSeries) {
    return NextResponse.json(
      { error: "Invalid basis." },
      { status: 400, headers: DOWNLOAD_ERROR_HEADERS },
    );
  }
  if (!isEncoding(encodingParam)) {
    return NextResponse.json(
      { error: "Invalid encoding." },
      { status: 400, headers: DOWNLOAD_ERROR_HEADERS },
    );
  }

  if (MAP_FORMATS.has(formatParam) && basisParam === "all-bases") {
    return NextResponse.json(
      { error: "Map formats need a single basis." },
      { status: 400, headers: DOWNLOAD_ERROR_HEADERS },
    );
  }

  // CSV 以外は utf8 のみ
  let safeEncoding: Encoding = formatParam === "csv" ? encodingParam : "utf8";

  // R2 の配信 snapshot からオンザフライで系列を取得 (47都道府県 × 全年)。家計調査は県庁所在市の名前にそろえる。
  const areaScope = rankingAreaScope(rankingKey);
  const seriesResult = await getRankingDownloadSeries(rankingKey, "prefecture", basisParam);
  if (!isOk(seriesResult)) return temporarilyUnavailable();
  const series = seriesResult.data.map((s) => ({
    ...s,
    values: withScopedAreaNames(s.values, areaScope),
  }));
  if (series.length === 0) {
    return NextResponse.json(
      { error: "No data for this ranking/basis." },
      { status: 404, headers: DOWNLOAD_ERROR_HEADERS },
    );
  }

  // 表示名と出典を item.json 1 件から取る。地図は文書名 (マイマップのレイヤ名)、CSV は末尾の出典表記に使う。
  // 読めなければ地図はキーのまま、CSV は「掲載ページの出典欄を参照」で出す (ダウンロード自体は止めない)。
  // 出典の欠けたファイルが edge に残らないよう、その回の応答は保存しない
  const itemResult = await readRankingItemFromR2(rankingKey, "prefecture");
  const item = isOk(itemResult) ? itemResult.data : null;
  let isCitationComplete = isOk(itemResult);
  // 1 つの基準だけのファイルは、画面の題と同じく基準の名前を添える
  const baseTitle = item?.title ?? null;
  const isSingleBasis = basisParam !== "all-bases" && basisParam !== "original";
  const title = baseTitle && isSingleBasis ? `${baseTitle}（${series[0].basisLabel}）` : baseTitle;
  const pageUrl = `${req.nextUrl.origin}${hrefFor("ranking", { rankingKey: encodeURIComponent(rankingKey) })}`;

  // 本文生成
  let bodyText: string;
  if (MAP_FORMATS.has(formatParam)) {
    const mapInput = {
      features: readPrefectureFeatures(),
      values: series[0].values,
      meta: { rankingKey, title, pageUrl },
    };
    bodyText = formatParam === "kml" ? buildMapKml(mapInput) : JSON.stringify(buildMapGeoJson(mapInput));
  } else if (formatParam === "json") {
    bodyText =
      basisParam === "all-bases"
        ? JSON.stringify(Object.fromEntries(series.map((s) => [s.basisKey, s.values])))
        : JSON.stringify(series[0].values);
  } else {
    // 別の指標の公表値は出典が元指標と違うことがあるので、その指標の item から出典を取る
    const citationSeries = await Promise.all(
      series.map(async (s) => {
        const own = s.sourceMetricKey ? await readRankingItemFromR2(s.sourceMetricKey, "prefecture") : null;
        if (own && !isOk(own)) isCitationComplete = false;
        const ownItem = own && isOk(own) ? own.data : null;
        return {
          label: s.basisLabel,
          values: s.values,
          computed: s.basisKey === "per_population" || s.basisKey === "per_area",
          ...(ownItem ? { source: { attribution: ownItem.attribution, source: ownItem.source } } : {}),
        };
      }),
    );
    const singleSource = basisParam === "all-bases" ? undefined : citationSeries[0]?.source;
    const citation = {
      title,
      attribution: (singleSource ?? item)?.attribution ?? null,
      source: (singleSource ?? item)?.source ?? null,
      dataSourceId: item?.dataSourceId ?? null,
      series: citationSeries,
      pageUrl,
      createdOn: new Date(Date.now() + JST_OFFSET_MS).toISOString().slice(0, 10),
    };
    const areaNameHeader = areaScope === CAPITAL_CITY_SCOPE ? "県庁所在市名" : "都道府県名";
    bodyText =
      basisParam === "all-bases"
        ? buildAllBasesCsv(series, citation, areaNameHeader)
        : buildSingleSeriesCsv(series[0].values, citation, areaNameHeader);
  }

  // 出力 body: UTF-8 / JSON は string をそのまま渡す (BodyInit)。
  // SJIS のみ iconv-lite で byte 列に encode。Workers で動かない等の失敗時は UTF-8 文字列に
  // graceful fallback する (500 を出さない)。動的 import でバンドル時の巻き込みも避ける。
  let responseBody: string | Uint8Array<ArrayBuffer> = bodyText;
  if (formatParam === "csv" && safeEncoding === "sjis") {
    try {
      const iconv = (await import("iconv-lite")).default;
      // BOM は UTF-8 の Excel 対策で、Shift_JIS には表せず先頭が「?」になるので外す
      responseBody = new Uint8Array(
        iconv.encode(
          bodyText.replace(/^\uFEFF/, "").replace(SJIS_UNMAPPABLE, (char) => SJIS_SUBSTITUTES[char]),
          "Shift_JIS",
        ),
      );
    } catch {
      responseBody = bodyText; // fallback: UTF-8 文字列
      safeEncoding = "utf8"; // Content-Type / filename を UTF-8 に合わせる
    }
  }

  const contentType = formatParam === "csv"
    ? safeEncoding === "sjis"
      ? "text/csv; charset=Shift_JIS"
      : "text/csv; charset=utf-8"
    : formatParam === "kml"
      ? "application/vnd.google-earth.kml+xml; charset=utf-8"
      : formatParam === "geojson"
        ? "application/geo+json; charset=utf-8"
        : "application/json; charset=utf-8";

  const filename = buildFilename(rankingKey, basisParam, formatParam, safeEncoding);

  return new NextResponse(responseBody, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": buildContentDisposition(filename),
      "X-Robots-Tag": "noindex",
      // オンザフライ生成だが結果は決定的なので edge に長めにキャッシュさせる
      ...(isCitationComplete ? DOWNLOAD_DATA_CACHE_HEADERS : NO_STORE_CACHE_HEADERS),
    },
  });
}
