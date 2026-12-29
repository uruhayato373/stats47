import { Suspense } from 'react';

import { notFound } from 'next/navigation';

import { lookupArea } from '@stats47/area';
import { selectAreaHighlights } from '@stats47/area-profile';
import { readAreaTopRanksFromR2 } from '@stats47/area-profile/server';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@stats47/components/atoms/ui/breadcrumb';
import { getMetricConfig } from '@stats47/data-configs';
import { hrefFor } from '@stats47/data-configs/content/href';
import { MUNICIPALITY_PREFECTURE_RANKING_KEYS, isMunicipalityPrefectureRankingPage } from '@stats47/data-configs/geo-scope';
import { normalizeUnitsInText } from '@stats47/data-configs/unit';
import { AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP, AREA_OVERVIEW_THEME_KEY, municipalityPrefectureAreaLabel } from '@stats47/ranking';

import Link from '@/components/atoms/SiteLink';
import { PageShell, PanelGrid } from '@/components/layout';
import { RailLinksCard } from '@/components/rail';

import {
  AdRow,
  composeAdRows,
  InFeedAdSlot,
} from '@/features/ads';
import { AreaDatabookSection, AreaKeyFacts, SpecialtyPreview } from '@/features/area-databook';
import { getAreaDatabook } from '@/features/area-databook/server';
import {
  AreaPageNav,
  AreaProfilePageClient,
  AreaRelatedRankingsCard,
  AreaRelatedBlogArticles,
  AreaTopRanksPreview,
  CitiesNavCard,
  RelatedAreas,
  generateAreaMetadata,
  generateAreaProfileBreadcrumbStructuredData,
  generateAreaProfileStructuredData,
} from '@/features/area-profile';
import { AreaGeoInsightsSection } from '@/features/geo-analysis/area';
import {
  AREA_THEMES,
  AreaThemeCommentarySection,
  buildFaqStructuredData,
  readAreaThemeCommentary,
} from '@/features/theme-dashboard/region.server';

import {
  AREA_AFTER_DATABOOK,
  AREA_END,
  AREA_INFEED,
} from '@/lib/google-adsense';

import { AREA_DATABOOK_SECTION_KEYS } from '@/config/area-child-pages';

import type { Metadata } from 'next';

/** 特別区を持つのは東京都だけ (カードの見出しの「市区町村 / 市町村」) */
const TOKYO_AREA_CODE = '13000';
const FEATURED_THEME_COUNT = 8;

/** 県内の市町村ランキング (県名×市区町村ランキング・MUNI-PREF-RANKING-ROUTE-01) への導線。 */
const MUNICIPALITY_PREFECTURE_RANKING_LINKS = [...MUNICIPALITY_PREFECTURE_RANKING_KEYS].map(
  (rankingKey) => ({ rankingKey, label: getMetricConfig(rankingKey)?.title ?? rankingKey })
);

/** 県トップから全ての県×テーマページを辿れるよう、主要テーマと残りを分ける。 */
const FEATURED_AREA_THEMES = AREA_THEMES.slice(0, FEATURED_THEME_COUNT);
const OTHER_AREA_THEMES = AREA_THEMES.slice(FEATURED_THEME_COUNT);

/**
 * オンデマンド ISR（24時間）。generateStaticParams は **空配列** を返す (キー列を返さない)。
 * 関数が無いと revalidate を書いても実行時の ISR が効かず毎リクエスト描画になり、キー列を返すと
 * ビルド時に R2 を読めず notFound が焼かれる (2026-06-22 障害)。理由の全文は ranking/[rankingKey]/page.tsx、
 * 契約は __tests__/render-mode-contract.test.ts (CF-CPU-ISR-01)。
 */
export async function generateStaticParams(): Promise<Array<{ areaCode: string }>> {
  return [];
}

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ areaCode: string }>;
}

/** 「特徴」カードの上位・下位それぞれの件数 (関連ブログ記事・構造化データ・県のトップの解説の事実も同じ選定結果を使う)。 */
const CARD_HIGHLIGHTS_PER_GROUP = AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP;
/** title / description に使う上位の件数。 */
const METADATA_HIGHLIGHTS = 3;

/**
 * 県名は地域マスタ、「特徴」は databook.json から選定関数で作る。
 * 県の profile.json は読まない (AREA-HIGHLIGHTS-SSOT-01)。
 */
async function loadArea(areaCode: string) {
  const area = lookupArea(areaCode);
  if (!area || area.areaType !== 'prefecture') return null;
  // databook の読み込み失敗でページ全体を落とさない (特徴カードと title の強調が消えるだけにする)。
  const databook = await getAreaDatabook(areaCode)
    .then((data) => data.databook)
    .catch(() => null);
  return { areaCode, areaName: area.areaName, databook };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { areaCode } = await params;
  const profile = await loadArea(areaCode);

  if (!profile) {
    return {
      title: '地域の特徴が見つかりません',
      description: '指定された地域のデータは存在しません。',
      alternates: { canonical: '/areas' },
    };
  }

  // description は「特徴」カードと同じ選定関数の上位で県ごとに変える。題は全県共通の型にする (AREA-PAGE-SPLIT-01。
  // 旧題は「教養娯楽費割合 … 全国3位」のような指標名を入れていたが、その語での検索は県のトップに来ていなかった)
  const { top } = selectAreaHighlights(profile.databook, { perGroup: METADATA_HIGHLIGHTS });
  const title = `${profile.areaName}の特徴｜統計データと全国順位でわかる人口・産業・暮らし`;
  const descriptionHighlights = top
    .map((s) => `${s.label} 全国${s.rank}位`)
    .join('、');
  const description = descriptionHighlights
    ? `${profile.areaName}の統計プロファイル。${descriptionHighlights}。人口・経済・教育など17カテゴリのデータを全国ランキングで比較。`
    : `${profile.areaName}の特徴を統計データから分析。人口・経済・教育など17カテゴリのデータを全国ランキングで比較。`;

  return generateAreaMetadata({ title, description, areaCode });
}

export default async function AreaProfilePage({ params }: PageProps) {
  const { areaCode } = await params;
  // 県のトップの解説 (「特徴」から書いたもの。デプロイ時に databook で監査を通ったものだけ)。無ければ出さない
  const [profile, commentary, topRanks] = await Promise.all([
    loadArea(areaCode),
    readAreaThemeCommentary(areaCode, AREA_OVERVIEW_THEME_KEY),
    // 読めなくても抜粋の節が消えるだけにする
    readAreaTopRanksFromR2(areaCode).catch(() => null),
  ]);

  if (!profile) {
    notFound();
  }

  const highlights = selectAreaHighlights(profile.databook, {
    perGroup: CARD_HIGHLIGHTS_PER_GROUP,
  });
  const structuredData = generateAreaProfileStructuredData({ profile, highlights });
  const breadcrumbStructuredData = generateAreaProfileBreadcrumbStructuredData({ profile });
  // このページの FAQPage は解説の Q&A の 1 つだけ (画面と同じ文にするため、表示と同じく単位の表記をそろえる)
  const faqStructuredData = commentary
    ? buildFaqStructuredData(
        commentary.faq.map((entry) => ({ q: normalizeUnitsInText(entry.question), a: normalizeUnitsInText(entry.answer) })),
      )
    : null;
  const [areaRow1, areaRow2] = composeAdRows([['adsense'], ['adsense']], [AREA_AFTER_DATABOOK, AREA_END], []);
  return (
    <>
      {/* 構造化データ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbStructuredData),
        }}
      />
      {faqStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
        />
      )}

      {/* 右レールは持たない。このページは県の要点と入口だけを置き、一覧は子ページに分ける (AREA-PAGE-SPLIT-01) */}
      <PageShell>
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>ホーム</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/areas" />}>都道府県一覧</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{profile.areaName}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <AreaProfilePageClient profile={profile} />

        <AreaPageNav areaCode={areaCode} areaName={profile.areaName} current="area" />

        <PanelGrid>
          <AreaRelatedRankingsCard areaName={profile.areaName} highlights={highlights} />

          {/* 「特徴」の解説 (要約と Q&A)。書いてよい数は上の「特徴」の値・年・順位だけ (AREA-THEME-COMMENTARY-01) */}
          {commentary && (
            <AreaThemeCommentarySection areaName={profile.areaName} themeTitle="特徴" content={commentary} />
          )}

          <AreaKeyFacts areaCode={areaCode} areaName={profile.areaName} />

          <AreaTopRanksPreview areaCode={areaCode} areaName={profile.areaName} snapshot={topRanks} />

          <SpecialtyPreview areaCode={areaCode} areaName={profile.areaName} />

          <div className="@container">
            <PanelGrid className="grid-cols-1 @min-[40rem]:grid-cols-2">
              <RailLinksCard
                title={`${profile.areaName}をテーマから見る`}
                items={FEATURED_AREA_THEMES.map((theme) => ({
                  id: theme.themeKey,
                  label: theme.title,
                  href: hrefFor('area-theme', { areaCode, themeSlug: theme.themeKey }),
                }))}
                layout="list"
                moreLink={{
                  href: '/themes',
                  label: '全国のテーマ一覧を見る →',
                }}
                trackingSurface="area_sidebar"
              />
              <RailLinksCard
                title={`${profile.areaName}のその他のテーマ`}
                items={OTHER_AREA_THEMES.map((theme) => ({
                  id: theme.themeKey,
                  label: theme.title,
                  href: hrefFor('area-theme', { areaCode, themeSlug: theme.themeKey }),
                }))}
                layout="list"
                collapsible
                trackingSurface="area_sidebar"
              />
            </PanelGrid>
          </div>

          {areaRow1.length > 0 && (
            <AdRow cells={areaRow1} position="area-row-1" trackingCategory={`area-${areaCode}`} wide />
          )}

          {/* 県のシンボルと昔話 */}
          <AreaDatabookSection
            areaCode={areaCode}
            areaName={profile.areaName}
            sectionKeys={AREA_DATABOOK_SECTION_KEYS.profile}
          />

          {/* 関連ブログ記事 (P0-AREAS-01 内部リンク強化) */}
          <Suspense fallback={null}>
            {/* 2026-11-12 オーナー決定: 記事を 6 件 (PC は 3 列 × 2 行) にし、一覧が 1 列の幅だけ 3 件目の後にインフィード広告を 1 つ入れる */}
            <AreaRelatedBlogArticles
              areaCode={areaCode}
              highlights={highlights}
              limit={6}
              inFeedAd={<InFeedAdSlot slot={AREA_INFEED} />}
            />
          </Suspense>

          <Suspense fallback={null}>
            <AreaGeoInsightsSection
              areaCode={areaCode}
              areaName={profile.areaName}
            />
          </Suspense>

          <CitiesNavCard areaCode={areaCode} areaName={profile.areaName} />

          <div className="@container">
            <PanelGrid className="grid-cols-1 @min-[40rem]:grid-cols-2">
              <RelatedAreas areaCode={areaCode} />
              <RailLinksCard
                title={`${profile.areaName}の${municipalityPrefectureAreaLabel(areaCode === TOKYO_AREA_CODE)}ランキング`}
                items={MUNICIPALITY_PREFECTURE_RANKING_LINKS.filter((link) =>
                  isMunicipalityPrefectureRankingPage(link.rankingKey, areaCode)
                ).map((link) => ({
                  id: link.rankingKey,
                  label: link.label,
                  href: hrefFor('municipality-pref-ranking', {
                    rankingKey: link.rankingKey,
                    prefCode: areaCode,
                  }),
                }))}
                layout="list"
                // 約 600〜720 本あり、開いたままだとスマホの高さの半分以上を占める。リンクは畳んでも HTML に残る
                collapsible
                chevron={false}
                trackingSurface="municipality_prefecture"
              />
            </PanelGrid>
          </div>

          {/*
                      広告②: 本文末尾。RailAdSlot は右レール(360px)前提の SurfaceCard 枠で、
                      本文カラム(840px)に置くと枠だけレール幅のまま浮く。他のハブ面と同じ
                      本文末尾の Multiplex に揃える (2026-07-29 是正)。RAIL_RECT は
                      home の左レールが引き続き使う。
                    */}
          {areaRow2.length > 0 && (
            <AdRow cells={areaRow2} position="area-row-2" trackingCategory={`area-${areaCode}`} wide />
          )}
        </PanelGrid>
      </PageShell>
    </>
  );
}
