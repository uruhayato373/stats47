/**
 * ランキングデータの構造化データ（JSON-LD）ユーティリティ
 *
 * SEO対策のための構造化データを生成
 */


import { hrefFor } from "@stats47/data-configs/content/href";
import { buildEstatTableUrl, readSourceConfigRef } from "@stats47/data-configs/data-source";
import {
  getRankingTitle,
  metricDisplayName,
  resolveNationalFigure,
  type RankingAreaScope,
  type RankingItem,
  type RankingValue,
} from "@stats47/ranking";

import { getRequiredBaseUrl } from "@/lib/env";
import { buildPersonAsAuthor } from "@/lib/structured-data/person";
import { buildPublisherOrganization } from "@/lib/structured-data/scripts";

import { buildRankingSummary } from "./build-ranking-summary";

/**
 * 本文に書く年ラベル (「2023年」/「2023年度」)。item.json の availableYears の yearName は metric の
 * yearFormat を反映しているのでそれを使う。見つからないときは従来の「年度」表記に戻す
 * (2026-09-27 まで暦年の指標でも「○年度」と書いていた)。
 */
function resolveYearLabel(
  rankingItem: Pick<RankingItem, "availableYears">,
  selectedYear: string,
): string {
  const year = selectedYear.slice(0, 4);
  const name = rankingItem.availableYears?.find((y) => y.yearCode?.slice(0, 4) === year)?.yearName?.trim();
  return name === `${year}年` || name === `${year}年度` ? name : `${selectedYear}年度`;
}

/** 名前 + 内訳 (「平均身長（高校2年・男子）」)。名前だけだと、題と違って何の値か分からない */
function structuredName(rankingItem: RankingItem): string {
  return metricDisplayName({ title: getRankingTitle(rankingItem), subtitle: rankingItem.subtitle });
}

/**
 * ランキングページのdescriptionを生成（JSON-LD 用）
 */
function buildDescription({
  itemName,
  sourceName,
  rankingItem,
  rankingValues,
  yearLabel,
  scope,
}: {
  itemName: string;
  sourceName: string;
  rankingItem: RankingItem;
  rankingValues: RankingValue[];
  yearLabel: string;
  scope: RankingAreaScope;
}): string {
  const summary = buildRankingSummary(rankingItem, rankingValues, scope);
  if (!summary) {
    return `日本の${scope.name}別${itemName}のランキングデータ。${sourceName}から取得した政府統計データを基に、${itemName}をランキング形式で表示しています。${yearLabel ? `${yearLabel}のデータを使用しています。` : ""}`;
  }
  return (
    `${itemName}の${yearLabel ? `${yearLabel}の` : ""}${scope.name}別ランキング。` +
    `1位は${summary.top.names}（${summary.top.valueText}）。` +
    (summary.topNames ? `上位3位は${summary.topNames}です。` : "") +
    `${sourceName}から取得した政府統計データを基に、${summary.count}${scope.countNoun}の${itemName}をランキング形式で表示しています。`
  );
}

/**
 * ランキングデータの構造化データを生成（Dataset）
 *
 * Google Dataset Searchでの表示を目的とする
 *
 * @param itemDetail - ランキングアイテム詳細
 * @param rankingData - ランキングデータ
 * @param year - 年度
 * @returns JSON-LD形式の構造化データ
 */
/**
 * ランキングトップページの ItemList 構造化データを生成
 *
 * Google 検索結果にランキング一覧を表示するための JSON-LD を返す。
 */
export function generateRankingTopPageStructuredData({
  featuredItems,
}: {
  featuredItems: { rankingKey: string; title: string }[];
}): object {
  const baseUrl = getRequiredBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "注目・おすすめのランキング一覧",
    url: `${baseUrl}/ranking`,
    itemListElement: featuredItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      url: `${baseUrl}${hrefFor("ranking", { rankingKey: item.rankingKey }, { followRedirect: false })}`,
    })),
  };
}

/**
 * 観測値から Q&A を作る。解説の Q&A が無いページと、値が県庁所在市のものなのに解説が県名で答えているページで、
 * 画面の FAQ として出す (FAQPage は RankingFaqSection が画面と同じ 1 組だけを出す)。
 * 2026-12-16 まで同じ中身を画面に出さずに FAQPage だけで足していて、解説の Q&A と 2 組になっていた。
 */
export function buildRankingFaq({
  rankingItem,
  rankingValues,
  selectedYear,
  scope,
}: {
  rankingItem: RankingItem;
  rankingValues: RankingValue[];
  selectedYear: string | undefined;
  scope: RankingAreaScope;
}): { items: { question: string; answer: string; type: string }[] } | null {
  const summary = buildRankingSummary(rankingItem, rankingValues, scope);
  // 全地域が同じ値だと、1 位も最下位も答えにならない
  if (!summary?.gapText) return null;

  const { top, bottom, formatValue, gapText } = summary;
  const itemName = structuredName(rankingItem);
  const inYear = selectedYear ? `${resolveYearLabel(rankingItem, selectedYear)}の` : "";
  const answerOf = (label: string, group: typeof top) =>
    group.count === 1
      ? `${inYear}${itemName}の${label}は${group.names}で、${group.valueText}です。`
      : `${inYear}${itemName}の${label}は${group.names}で、同じ${group.valueText}で並んでいます。`;

  const national = resolveNationalFigure(rankingValues, scope.countNoun);

  return {
    items: [
      { question: `${itemName}が1位の${scope.name}はどこですか？`, answer: answerOf("1位", top), type: "top_ranking" },
      { question: `${itemName}が最下位の${scope.name}はどこですか？`, answer: answerOf("最下位", bottom), type: "bottom_ranking" },
      ...(national
        ? [{
            question: `${itemName}の${national.label}はいくつですか？`,
            answer: `${inYear}${itemName}の${national.label}は約${formatValue(national.value)}です。`,
            type: "average",
          }]
        : []),
      {
        question: `${itemName}の1位と最下位の差はどのくらいですか？`,
        answer: `1位の${top.names}（${top.valueText}）と最下位の${bottom.names}（${bottom.valueText}）の開きは${gapText}です。`,
        type: "gap",
      },
    ],
  };
}

/**
 * temporalCoverage 文字列を生成する。
 *
 * - selectedYear が単独 → そのまま返す
 * - availableYears に複数年あり → ISO 8601 期間表記 "YYYY/YYYY" を返す (Schema.org 推奨)
 * - 何も無い → undefined
 */
function buildTemporalCoverage(
  selectedYear: string | undefined,
  availableYears: { yearCode: string; yearName: string }[] | null | undefined,
): string | undefined {
  if (availableYears && availableYears.length >= 2) {
    const years = availableYears
      .map((y) => y.yearCode?.slice(0, 4))
      .filter((y): y is string => /^\d{4}$/.test(y ?? ""))
      .sort();
    if (years.length >= 2) {
      const earliest = years[0];
      const latest = years[years.length - 1];
      if (earliest !== latest) return `${earliest}/${latest}`;
    }
  }
  if (selectedYear) {
    return selectedYear.slice(0, 4);
  }
  return undefined;
}

/**
 * JSON-LD の isBasedOn / citation に使う一次データ。item.json に焼き込まれた sourceConfig から取る
 * (`item.source` は builder が出力しない旧フィールドで、参照すると常に空だった)。
 * e-Stat の表なら統計表そのものの URL を指す。
 */
function resolvePrimarySource(
  rankingItem: RankingItem,
): { name: string; url: string } | null {
  const config = rankingItem.sourceConfig;
  const source = readSourceConfigRef(config);
  const name = source.name ?? rankingItem.attribution?.compilation?.name;
  if (!name) return null;
  const tableId = config?.recipe.estatParams?.statsDataId;
  if (tableId) return { name, url: buildEstatTableUrl(tableId) };
  const url = source.url ?? rankingItem.attribution?.compilation?.url;
  return url ? { name, url } : null;
}

export function generateRankingPageStructuredData({
  rankingItem,
  rankingValues,
  selectedYear,
  scope,
}: {
  rankingItem: RankingItem;
  rankingValues: RankingValue[];
  selectedYear: string | undefined;
  scope: RankingAreaScope;
}): object {
  const baseUrl = getRequiredBaseUrl();
  const itemName = structuredName(rankingItem);
  const unit = rankingItem.unit || "";
  const primarySource = resolvePrimarySource(rankingItem);
  const sourceName = primarySource?.name ?? "e-Stat";

  const url = `${baseUrl}${hrefFor("ranking", { rankingKey: rankingItem.rankingKey }, { followRedirect: false })}`;

  // descriptionを50文字以上に改善し、ランキングデータの具体的な情報を含める
  const yearLabel = selectedYear ? resolveYearLabel(rankingItem, selectedYear) : "";
  const description = buildDescription({
    itemName,
    sourceName,
    rankingItem,
    rankingValues,
    yearLabel,
    scope,
  });

  const temporalCoverage = buildTemporalCoverage(
    selectedYear,
    rankingItem.availableYears,
  );

  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: selectedYear ? `${itemName} ${yearLabel}` : itemName,
    description: description.slice(0, 5000),
    url,
    keywords: [
      "統計",
      scope.name,
      "ランキング",
      itemName,
      rankingItem.categoryKey,
      selectedYear || "",
    ].filter(Boolean),
    // creator は統計を整理・公開した運営者 (Person)
    creator: buildPersonAsAuthor(baseUrl),
    // publisher は組織主体 (logo + sameAs 付き)
    publisher: buildPublisherOrganization(baseUrl),
    // 更新日時 (Google freshness シグナル)
    ...(rankingItem.updatedAt && {
      dateModified: rankingItem.updatedAt,
    }),
    license: {
      "@type": "CreativeWork",
      "@id": "https://www.stat.go.jp/info/riyou.html",
      url: "https://www.stat.go.jp/info/riyou.html",
      name: "政府統計の利用規約",
      description: "総務省統計局が定める政府統計の利用規約",
    },
    ...(primarySource && {
      isBasedOn: {
        "@type": "Dataset",
        name: primarySource.name,
        url: primarySource.url,
        description: `${primarySource.name}を出典として、${itemName}の${scope.name}別の値を取得しています。stats47では、この出典の数値を地域ごとに比較できるランキングとして整理し、出典へのリンクとともに掲載しています。`.slice(0, 5000),
      },
      // E-E-A-T: 一次データの出典を明示
      citation: {
        "@type": "CreativeWork",
        name: primarySource.name,
        url: primarySource.url,
      },
    }),
    ...(temporalCoverage && { temporalCoverage }),
    spatialCoverage: {
      "@type": "Place",
      name: "日本",
      geo: {
        "@type": "GeoShape",
        name: "日本全国47都道府県",
      },
    },
    ...(unit && {
      variableMeasured: {
        "@type": "PropertyValue",
        name: itemName,
        unitText: unit,
      },
    }),
    // Google Dataset Search はデータカタログへの所属を強いシグナルとして扱う。
    // 一次配信元 (e-Stat 政府統計総合窓口) を DataCatalog として明示する。
    includedInDataCatalog: {
      "@type": "DataCatalog",
      name: "e-Stat 政府統計の総合窓口",
      url: "https://www.e-stat.go.jp/",
    },
    // 無償アクセス可能 (Dataset Search 推奨プロパティ)
    isAccessibleForFree: true,
    // 正規 URL を identifier に据え、Dataset Search の重複排除を助ける
    identifier: url,
    // distribution: 機械可読な CSV / JSON を優先列挙する。Google Dataset Search は
    // DataDownload (CSV/JSON 等) を HTML ページより重視する。既存のオンザフライ生成 API
    // (/api/ranking/[key]/download) を contentUrl に指定。baseUrl + rankingKey から直接組む。
    distribution: [
      {
        "@type": "DataDownload",
        name: `${itemName} (CSV)`,
        encodingFormat: "text/csv",
        contentUrl: `${baseUrl}/api/ranking/${rankingItem.rankingKey}/download?format=csv`,
      },
      {
        "@type": "DataDownload",
        name: `${itemName} (JSON)`,
        encodingFormat: "application/json",
        contentUrl: `${baseUrl}/api/ranking/${rankingItem.rankingKey}/download?format=json`,
      },
      {
        "@type": "DataDownload",
        encodingFormat: "text/html",
        contentUrl: url,
      },
    ],
  };
}
