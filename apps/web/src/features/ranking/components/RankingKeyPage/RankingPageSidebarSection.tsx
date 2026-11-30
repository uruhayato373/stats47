import { Suspense } from "react";

import { LayoutGrid } from "lucide-react";


import { RailRowKindIcon } from "@/components/rail";

import { RailAdSlot } from "@/features/ads";
import type { AreaType } from "@/features/area";
import { RelatedContentNavigation } from "@/features/content-navigation/RelatedContentNavigation";

import {
  RANKING_RAIL_MIDDLE,
  RANKING_SIDEBAR_TOP,
} from "@/lib/google-adsense";

import { RankingItemsSidebar } from "../RankingSidebar";
import { PortStatisticsMapCard } from "../RankingSidebar/PortStatisticsMapCard";
import { RelatedArticlesCard } from "../RankingSidebar/RelatedArticlesCard";
import { SameSurveyRankings, SurveyCard } from "../RankingSidebar/SurveyCard";

import type { SurveyRelatedItem } from "../../services/load-ranking-page-model";
import type { RankingItem } from "@stats47/ranking";

/** テーマの行の左端に、種類 (テーマ) の色付きの四角を置く (調査・ランキングの行と見分ける) */
function themeRowIcon() {
  return <RailRowKindIcon kind="theme" />;
}


interface RankingPageSidebarSectionProps {
  rankingKey: string;
  areaType: AreaType;
  rankingItem: Pick<RankingItem, "categoryKey" | "groupKey">;
  /** この統計の出典調査 (originalSurveys 焼き込み、1-2 件) */
  surveys: { id: string; name: string }[];
  /** 同じ調査の関連ランキング (上位 5 件) */
  surveyRelatedItems?: SurveyRelatedItem[];
}

function RankingPageSidebarSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-64 rounded-card bg-muted" />
      <div className="h-32 rounded-card bg-muted" />
    </div>
  );
}

export function RankingPageSidebarSection({
  rankingKey,
  areaType,
  rankingItem,
  surveys,
  surveyRelatedItems,
}: RankingPageSidebarSectionProps) {
  return (
    <Suspense fallback={<RankingPageSidebarSkeleton />}>
      {/* 本文の order-5 枠 (rail:hidden) と同じシェル幅基準で出し分け、二重に出さない。
          contents にして、記事が無いときに空の枠がレールの先頭に gap の分の段差を作らないようにする */}
      <div className="hidden rail:contents">
        <RelatedArticlesCard rankingKey={rankingKey} areaType={areaType} placement="rail" />
      </div>
      {areaType === "prefecture" && (
        <RelatedContentNavigation
          title="関連するテーマ"
          icon={<LayoutGrid />}
          itemIcon={themeRowIcon}
          sourceId={`ranking:${rankingKey}`}
          kinds={['theme']}
          limit={3}
          surface="ranking_theme"
        />
      )}
      {areaType === "prefecture" && (
        <RelatedContentNavigation
          title="この指標の地域分析"
          sourceId={`ranking:${rankingKey}`}
          kinds={['geo']}
          limit={1}
          surface="ranking_geo"
        />
      )}
      <RailAdSlot slot={RANKING_SIDEBAR_TOP} />
      {/* 上段と中段の AdSense の間に調査のカードを置き、広告の枠を隣り合わせにしない (広告の枠の台帳 ads.placements) */}
      <SurveyCard
        surveys={surveys.map((survey) => ({ id: survey.id, name: survey.name }))}
        relatedItems={surveyRelatedItems}
        title="データの出どころ"
      />
      {/* 中段の AdSense (2026-11-12 オーナー決定: アフィリエイトを止め、PR の枠 (労働系の固定のバナーと文脈のバナー) から替えた) */}
      <RailAdSlot slot={RANKING_RAIL_MIDDLE} />
      {/* 分野のランキング一覧を中段と右レールの最後の AdSense の間に置き、広告の枠を隣り合わせにしない
          (2026-10-29 オーナー判断。AdSense 上段が上に上がり、デスクトップでは最初の画面に入ることがある) */}
      <RankingItemsSidebar
        rankingKey={rankingKey}
        areaType={areaType}
        categoryKey={rankingItem.categoryKey}
      />
      <PortStatisticsMapCard rankingKey={rankingKey} groupKey={rankingItem.groupKey} />
      {/* 右レールの最後 = 追従する広告 (RankingKeyPageClient の RailAdSlot sticky) の直上。PC だけ
          (RANKING-RAIL-CIRCULATION-01・2026-11-30 オーナー決定)。調査のカードの中の同じ一覧は広い画面では隠す */}
      <SameSurveyRankings surveyName={surveys[0]?.name} items={surveyRelatedItems ?? []} />
    </Suspense>
  );
}
