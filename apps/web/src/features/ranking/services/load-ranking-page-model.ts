import "server-only";

import { readRankingAiContentFromR2 } from "@stats47/ai-content/server";
import { shouldShowMetricTotal } from "@stats47/data-configs/metric-summary-display";
import { formatUnitForDisplay } from "@stats47/data-configs/unit";
import { CAPITAL_CITY_SCOPE, getRankingTitle, resolveRankingValueDisplay } from "@stats47/ranking";
import {
  readAllYearsRankingValuesWithReferencesFromR2,
  readRankingItemsBySurveyFromR2,
} from "@stats47/ranking/server";
import { isOk } from "@stats47/types";

import { findCategoryByKey } from "@/features/category/server";
import {
  buildRankingFaq,
  generateRankingPageStructuredData,
} from "@/features/ranking";
import { prioritizeSurveyRankings } from "@/features/survey/select-survey-representative-rankings";
import { getSurveyEditorialContent } from "@/features/survey/survey-editorial";

import { logger } from "@/lib/logger";
import { rankingAreaScope, withScopedAreaNames } from "@/lib/ranking-area-scope";

import {
  buildNationalAverageSeries,
  type NationalAveragePoint,
} from "../lib/build-national-average-series";
import { cachedFindRankingItem } from "../lib/cached-ranking-item";
import { rewriteCommentaryUnits } from "../lib/commentary-display-unit";
import { rankingTop1Value } from "../lib/ranking-top1-label";
import { selectCurrentAiContent } from "../lib/select-current-ai-content";

const AREA_TYPE = "prefecture" as const;

/** yearCode (4 桁 / 10 桁フルタイムコード) を 4 桁年に揃えて比較する */
function sameYear(a: string, b: string): boolean {
  return String(a).slice(0, 4) === String(b).slice(0, 4);
}


/** 右レールの「同じ調査のほかのランキング」の 1 行。top1 は「1位 東京都 1,424万人」(値が無ければ null) */
export interface SurveyRelatedItem {
  rankingKey: string;
  title: string;
  top1: string | null;
}

function surveyRankingTop1(item: Parameters<typeof rankingTop1Value>[0]): string | null {
  const shown = rankingTop1Value(item);
  if (!item.top1 || !shown) return null;
  return `${item.top1.rank ?? 1}位 ${item.top1.areaName} ${shown.value}${formatUnitForDisplay(shown.unit)}`;
}

export async function loadRankingPageModel(rankingKey: string) {
  const rankingItemResult = await cachedFindRankingItem(rankingKey, AREA_TYPE);
  // 読み取りの失敗 (err) は「存在しない」(ok(null)) と分けて投げる。ISR は描画結果を保存するので、
  // 失敗を notFound にすると R2 の一時的な失敗が「見つかりません」として再描画まで残る。例外は保存されない
  if (!isOk(rankingItemResult)) throw rankingItemResult.error;
  const rankingItem = rankingItemResult.data;

  if (!rankingItem) {
    return null;
  }

  const availableYears = rankingItem.availableYears || [];
  const selectedYear = availableYears[0]?.yearCode || "";

  // 全年を 1 read。readRankingValuesFromR2 (単年) も内部で values.json を丸ごと取得して
  // からメモリ上で年 partition を絞っているだけなので、全年版に替えても R2 の GET 回数・
  // 転送バイト数は変わらない。選択年はここで filter し、全年配列は client へ渡さない
  // (畳んだ全国平均系列 ≤50 点だけを渡す。全年配列は最大 400KB 超で RSC payload に乗せられない)。
  // 参考値 (推計の人数が下限未満で順位から外した県・年) も同じ 1 read で取る。件数は数行なので全年を client へ渡す
  const allYearsPromise = readAllYearsRankingValuesWithReferencesFromR2(rankingKey, AREA_TYPE)
    .then((r) => {
      // 主データ。失敗を空の表として描くと ISR がその描画を保存するので投げる (上の item と同じ理由)
      if (!isOk(r)) {
        logger.error({ error: r.error }, "RankingKeyPage: 全年 ranking values 取得失敗");
        throw r.error;
      }
      return r.data;
    });

  // 都道府県 TopoJSON はここで取得しない。1,015,004 bytes が RSC payload へ直列化され、
  // ranking HTML 1,232,628 bytes の約 82% を占めていた (2026-08-05 実測)。地図は
  // next/dynamic の ssr:false でサーバー描画されないため hydration まで使われず、
  // 純粋な無駄だった。RankingMapChartClient が簡略化した形データを client fetch する。

  const aiContentPromise = readRankingAiContentFromR2(rankingKey, AREA_TYPE).catch(
    (error) => {
      logger.error({ error }, "RankingKeyPage: AI content 取得失敗");
      return null;
    },
  );

  // この統計の出典調査 (builder が item.json に焼き込んだ originalSurveys)。
  // 旧実装は全調査リスト (readSurveysFromR2) をサイドバーに出しており、無関係な調査が
  // 並ぶ + surveyName を別 fetch していた。焼き込み済みデータで追加 fetch ゼロにする。
  // 正典: .claude/rules/survey-linkage-standards.md
  const originalSurveys = rankingItem.originalSurveys ?? [];

  // 同じ調査の関連ランキング (先頭 survey の items.json、自分自身を除く)。調査の編集設定の
  // 「読者の問い」が指すランキングを先頭にする (items.json の順だと家計調査はエアコン消費量・情報通信係数が先に出た)
  const primarySurveyId = rankingItem.surveyIds?.[0] ?? rankingItem.surveyId ?? null;
  const surveyPreferredKeys = primarySurveyId
    ? (getSurveyEditorialContent(primarySurveyId)?.readerQuestions.map((q) => q.rankingKey) ?? [])
    : [];
  const surveyRelatedItemsPromise = primarySurveyId
    ? readRankingItemsBySurveyFromR2(primarySurveyId)
        .then((r) =>
          isOk(r)
            ? prioritizeSurveyRankings(r.data, surveyPreferredKeys)
                .filter((it) => it.rankingKey !== rankingKey)
                .slice(0, 5)
                .map((it) => ({ rankingKey: it.rankingKey, title: it.title, top1: surveyRankingTop1(it) }))
            : [],
        )
        .catch(() => [] as SurveyRelatedItem[])
    : Promise.resolve([] as SurveyRelatedItem[]);

  const categoryPromise = rankingItem.categoryKey
    ? findCategoryByKey(rankingItem.categoryKey)
        .then((r) => (isOk(r) ? r.data : null))
        .catch(() => null)
    : Promise.resolve(null);

  const areaScope = rankingAreaScope(rankingKey);
  const [
    { values: allYearsValues, referenceValues },
    aiContent,
    surveyRelatedItems,
    category,
  ] = await Promise.all([
    allYearsPromise,
    aiContentPromise,
    surveyRelatedItemsPromise,
    categoryPromise,
  ]);
  // 観測値の年を更新した直後に旧年の考察を表示すると、順位・数値の説明が誤る。
  // 新年の審査済み解説が R2 に入るまでは考察を隠す。
  const storedAiContent = selectCurrentAiContent(aiContent, selectedYear);

  // 選択年の 47 行 (従来 readRankingValuesFromR2 が返していたもの)
  const rankingValues = selectedYear
    ? withScopedAreaNames(allYearsValues.filter((v) => sameYear(v.yearCode, selectedYear)), areaScope)
    : [];
  // 公表年があるのに 1 行も無いのは配信の欠落 (一部の県の欠測とは別)。空の表を ISR に保存させない (PUBLIC-READ-FAILURE-01)
  if (selectedYear && rankingValues.length === 0) {
    throw new Error(`ランキングの値が R2 にありません: ${rankingKey} (${selectedYear})`);
  }
  // 解説は元の単位で書かれたものが R2 にあるので、表と同じ表示単位に直してから本文・FAQ・構造化データへ渡す
  const tableValues = rankingValues.map((v) => v.value);
  const valueDisplay = resolveRankingValueDisplay(rankingItem, tableValues);
  const inTableUnit = <T extends string | null | undefined>(text: T) =>
    text ? rewriteCommentaryUnits(text, rankingItem.unit, valueDisplay, tableValues) : text;
  const currentAiContent = storedAiContent && {
    ...storedAiContent,
    faq: inTableUnit(storedAiContent.faq),
    insights: inTableUnit(storedAiContent.insights),
    regionalAnalysis: inTableUnit(storedAiContent.regionalAnalysis),
  };
  // 全国平均の推移。全年から畳むので client には ≤50 点しか渡らない
  const nationalAverageSeries: NationalAveragePoint[] =
    buildNationalAverageSeries(allYearsValues, { showTotal: shouldShowMetricTotal(rankingKey) });

  const breadcrumbCategory = category
    ? { key: category.categoryKey, name: category.categoryName }
    : null;

  const structuredData = generateRankingPageStructuredData({
    rankingItem,
    rankingValues,
    selectedYear,
    scope: areaScope,
  });
  // 画面の FAQ と FAQPage はこの 1 組だけ。解説の Q&A は県名で答えるので、値が県庁所在市のものなら観測値から作る
  const commentaryFaq = areaScope === CAPITAL_CITY_SCOPE ? null : currentAiContent?.faq;
  const generatedFaq = commentaryFaq ? null : buildRankingFaq({ rankingItem, rankingValues, selectedYear, scope: areaScope });
  const faqJson = commentaryFaq ?? (generatedFaq ? JSON.stringify(generatedFaq) : null);

  return {
    areaType: AREA_TYPE,
    rankingName: getRankingTitle(rankingItem),
    rankingItem,
    selectedYear,
    rankingValues,
    referenceValues: withScopedAreaNames(referenceValues, areaScope),
    areaScope,
    nationalAverageSeries,
    aiContent: currentAiContent,
    originalSurveys,
    surveyRelatedItems,
    category,
    breadcrumbCategory,
    structuredData,
    faqJson,
  };
}

export type RankingPageModel = NonNullable<
  Awaited<ReturnType<typeof loadRankingPageModel>>
>;
