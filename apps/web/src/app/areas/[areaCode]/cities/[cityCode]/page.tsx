import { Suspense } from "react";

import { notFound } from "next/navigation";

import { buildCityFaq } from "@stats47/area-profile";
import { getMetricConfig } from "@stats47/data-configs";
import { hrefFor } from "@stats47/data-configs/content/href";
import { buildCityPageMeta } from "@stats47/ranking";

import { FaqSection } from "@/components/content";
import { PageHeader, PageShell, PanelGrid } from "@/components/layout";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RailLinksCard } from "@/components/rail";

import { AdRow, composeAdRows, InFeedAdSlot } from "@/features/ads";
import {
  CityAccessSection,
  CityDatabookView,
  CityFlowSection,
  CityPageFooter,
  CityProducersSection,
  CityProfileSections,
  getCityRouteContext,
} from "@/features/area-profile";
import { readCityAccess, readCityDatabook, readCityFlow, readCityProducers, readCityProfile } from "@/features/area-profile/server";
import { RelatedArticles } from "@/features/content-navigation/RelatedArticles";
import { readContentRecommendations } from "@/features/content-navigation/server";
import { MunicipalityWardBreakdownSection } from "@/features/municipalities/server";
import { MUNICIPALITY_SWITCHER_THEMES } from "@/features/theme-dashboard/config/theme-switcher-themes";

import { getRequiredBaseUrl } from "@/lib/env";
import { CITY_INARTICLE_1, CITY_INARTICLE_2, CITY_INARTICLE_3, CITY_INFEED } from "@/lib/google-adsense";
import { ogpImageKeys, ogpImageUrl } from "@/lib/metadata/ogp-image";
import { UrlPolicy } from "@/lib/url-policy";

import { isCityThemeIndexable } from "@/config/city-theme-index-stage";

import type { MetricPresentation } from "@stats47/types";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ areaCode: string; cityCode: string }>;
}

/**
 * データブックは公開対象の市区町村にだけある。対象外 (政令指定都市の行政区・「特別区部」の集約行) は
 * R2 を読まずに索引から外す。
 */
/** 行政区の内訳の地図は人口を塗るので、人口の指標と同じ色の方式を使う */
// A few wards at a time, so five quantile steps; the colour ledger holds nation-wide sets, not one city's wards.
const WARD_MAP_VISUALIZATION = { ...getMetricConfig("total-population")!.visualization, classification: { method: "quantile", classes: 5 } } satisfies MetricPresentation;

async function readDatabook(areaCode: string, cityCode: string) {
  return UrlPolicy.city.isIndexable(areaCode, cityCode)
    ? readCityDatabook(areaCode, cityCode)
    : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { areaCode, cityCode } = await params;
  const context = getCityRouteContext(areaCode, cityCode);
  if (!context) {
    return { title: "市区町村が見つかりません", robots: "noindex, follow" };
  }

  const databook = await readDatabook(areaCode, cityCode);
  const { title, description } = databook
    ? buildCityPageMeta(databook, context.pref.areaName)
    : {
        title: `${context.cityShortName}（${context.pref.areaName}）の統計データ`,
        description: `${context.city.areaName}の統計データ。`,
      };

  return {
    title,
    description,
    robots: databook ? "index, follow" : "noindex, follow",
    alternates: { canonical: hrefFor("city", { areaCode, cityCode }) },
    // 親県の静的 R2 OGP を明示。未指定だと最寄りの areas/[areaCode]/opengraph-image (ランタイム) に
    // 落ち Cloudflare Worker で 500 になる (正典: .claude/rules/ogp-image-standards.md §3 課題0)。
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: ogpImageUrl(ogpImageKeys.area(areaCode)), width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary", title, description },
  };
}

/**
 * オンデマンド ISR（24時間）。generateStaticParams は **空配列** を返す (キー列を返さない)。
 * 関数が無いと revalidate を書いても実行時の ISR が効かず毎リクエスト描画になり、キー列を返すと
 * ビルド時に R2 を読めず notFound が焼かれる (2026-06-22 障害)。理由の全文は ranking/[rankingKey]/page.tsx、
 * 契約は __tests__/render-mode-contract.test.ts (CF-CPU-ISR-01)。
 */
export async function generateStaticParams(): Promise<Array<{ areaCode: string; cityCode: string }>> {
  return [];
}

export const revalidate = 86400;

/** 関連記事を探すときに使う指標の数 (見出しの指標と、データブックの先頭の分野)。 */
const RELATED_METRIC_LIMIT = 12;

export default async function CityPage({ params }: PageProps) {
  const { areaCode, cityCode } = await params;
  const context = getCityRouteContext(areaCode, cityCode);
  if (!context) {
    notFound();
  }

  const databook = await readDatabook(areaCode, cityCode);
  const [profile, flow, access, producers] = databook
    ? await Promise.all([readCityProfile(areaCode, cityCode), readCityFlow(cityCode), readCityAccess(cityCode), readCityProducers(cityCode)])
    : [null, null, null, null];
  const meta = databook ? buildCityPageMeta(databook, context.pref.areaName) : null;
  // 「◯◯市 人口」の問いに本文の文で答える (値はデータブックだけ。MUNI-CITY-PAGE-SNIPPET-01)
  const faq = databook ? buildCityFaq(databook, context.pref.areaName) : [];
  const relatedMetricKeys = databook
    ? [...new Set([...databook.headlineKeys, ...databook.sections.flatMap((section) => section.metricKeys)])].slice(
        0,
        RELATED_METRIC_LIMIT,
      )
    : [];
  // 関連記事は 6 件 (都道府県のページと同じ)。一覧が 1 列のとき 3 件目の後にインフィード広告を入れる
  const relatedArticles = databook
    ? await readContentRecommendations({ sourceId: `city:${areaCode}:${cityCode}`, kinds: ["blog"], rankingKeys: relatedMetricKeys, limit: 6 })
    : [];
  // 広告の段 (2026-11-13 オーナー決定): 「分野別のデータ」の前・財政の章の前・医療・福祉と教育の章の前に記事内広告を本文の幅いっぱいに出す。
  // スマホで広告の間が約 3,300〜4,700px (千代田区の実測)。章が無い市区町村ではその章の前の段は出ない
  const [rowSections, rowFinance, rowWelfare] = composeAdRows(
    [["adsense"], ["adsense"], ["adsense"]],
    [CITY_INARTICLE_1, CITY_INARTICLE_2, CITY_INARTICLE_3],
    [],
  );
  // 検索に出している市区町村×テーマへの入口 (2026-12-25)。それまでは地域の Sheet (押すまで HTML に無い) からしか行けなかった。
  // 範囲は robots・サイトマップと同じ判定なので、対象でない市区町村では空になり何も出さない (最大 24 本)
  const themeLinks = MUNICIPALITY_SWITCHER_THEMES.filter((theme) => isCityThemeIndexable(cityCode, theme.themeKey)).map((theme) => ({
    id: theme.themeKey,
    label: theme.title,
    href: hrefFor("city-theme", { areaCode, cityCode, themeSlug: theme.themeKey }),
  }));
  const tracking = `city-${cityCode}`;
  // 市区町村を AdministrativeArea として書き、県に含まれることを示す (MUNI-CITY-PAGE-SNIPPET-01 ④)。
  // Dataset は GSC-DATASET-NESTED-SCHEMA-01 の結果が出るまで付けない
  const baseUrl = getRequiredBaseUrl();
  const placeStructuredData = databook
    ? {
        "@context": "https://schema.org",
        "@type": "AdministrativeArea",
        name: context.cityShortName,
        url: `${baseUrl}${hrefFor("city", { areaCode, cityCode })}`,
        containedInPlace: {
          "@type": "AdministrativeArea",
          name: context.pref.areaName,
          url: `${baseUrl}${hrefFor("area", { areaCode })}`,
        },
      }
    : null;

  return (
    <PageShell>
      {placeStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(placeStructuredData) }}
        />
      )}
      <Breadcrumbs
        items={[
          { label: "ホーム", href: "/" },
          { label: "都道府県一覧", href: "/areas" },
          { label: context.pref.areaName, href: hrefFor("area", { areaCode }) },
          { label: context.cityShortName },
        ]}
      />
      <PageHeader
        title={`${context.cityShortName}の${databook ? "人口・" : ""}統計データ`}
        description={meta?.description}
      />

      {/* main はルートレイアウトの main#main-content だけ (ページ内で入れ子にしない) */}
      <PanelGrid>
        {databook ? (
          <CityDatabookView
            databook={databook}
            cityShortName={context.cityShortName}
            prefName={context.pref.areaName}
            afterHeadline={
              <>
                {profile && <CityProfileSections profile={profile} cityShortName={context.cityShortName} prefectureCode={areaCode} />}
                {flow && <CityFlowSection flow={flow} cityShortName={context.cityShortName} prefectureCode={areaCode} />}
                {access && <CityAccessSection access={access} cityShortName={context.cityShortName} />}
                {producers && <CityProducersSection producers={producers} cityShortName={context.cityShortName} prefName={context.pref.areaName} />}
              </>
            }
            afterHighlights={<FaqSection title={`${context.cityShortName}のよくある質問`} items={faq} />}
            adBeforeSections={rowSections.length > 0 && <AdRow cells={rowSections} position="city-row-1" trackingCategory={tracking} wide />}
            adBeforeChapter={{
              "chapter-finance": rowFinance.length > 0 && <AdRow cells={rowFinance} position="city-row-2" trackingCategory={tracking} wide />,
              "chapter-welfare-education": rowWelfare.length > 0 && <AdRow cells={rowWelfare} position="city-row-3" trackingCategory={tracking} wide />,
            }}
          />
        ) : (
          <p role="status" className="border border-border bg-muted/20 p-5 text-sm text-muted-foreground">
            この地域の統計データは、市区町村の一覧から各市区町村のページでご覧ください。
          </p>
        )}

        {/* 政令指定都市だけ: 行政区の内訳 (WardMode split。MUNI-DESIGNATED-CITY-WARDS-01) */}
        {databook?.wardBreakdown && (
          <Suspense fallback={<div className="h-72 animate-pulse bg-muted/40" aria-hidden />}>
            <MunicipalityWardBreakdownSection
              breakdown={databook.wardBreakdown}
              prefectureCode={areaCode}
              cityShortName={context.cityShortName}
              visualization={WARD_MAP_VISUALIZATION}
            />
          </Suspense>
        )}

        {themeLinks.length > 0 && (
          <RailLinksCard title={`${context.cityShortName}をテーマ別に見る`} items={themeLinks} trackingSurface="theme_region" />
        )}

        <RelatedArticles
          items={relatedArticles}
          surface="municipality_related"
          insertAfter={{ index: 3, node: <InFeedAdSlot slot={CITY_INFEED} /> }}
        />

        <CityPageFooter
          areaCode={areaCode}
          prefName={context.pref.areaName}
          activeCityCode={cityCode}
        />
      </PanelGrid>
    </PageShell>
  );
}
