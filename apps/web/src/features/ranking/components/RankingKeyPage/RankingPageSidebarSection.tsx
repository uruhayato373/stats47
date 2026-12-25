import { Suspense } from "react";

import { hrefFor } from "@stats47/data-configs/content/href";
import { LayoutGrid } from "lucide-react";


import { RailLinksCard, RailRowKindIcon } from "@/components/rail";

import { RailAdSlot } from "@/features/ads";
import type { AreaType } from "@/features/area";
import { RelatedContentNavigation } from "@/features/content-navigation/RelatedContentNavigation";

import {
  RANKING_RAIL_MIDDLE,
  RANKING_SIDEBAR_TOP,
} from "@/lib/google-adsense";

import { PortStatisticsMapCard } from "../RankingSidebar/PortStatisticsMapCard";
import { RelatedArticlesCard } from "../RankingSidebar/RelatedArticlesCard";
import { SurveyCard } from "../RankingSidebar/SurveyCard";

import type { RankingItem } from "@stats47/ranking";

/** テーマの行の左端に、種類 (テーマ) の色付きの四角を置く (調査・ランキングの行と見分ける) */
function themeRowIcon() {
  return <RailRowKindIcon kind="theme" />;
}


interface RankingPageSidebarSectionProps {
  rankingKey: string;
  areaType: AreaType;
  rankingItem: Pick<RankingItem, "groupKey">;
  /** この統計の出典調査 (originalSurveys 焼き込み、1-2 件) */
  surveys: { id: string; name: string }[];
  /** このランキングの分野 */
  category: { key: string; name: string } | null;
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
  category,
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
        title="データの出どころ"
      />
      {/* 中段の AdSense (2026-11-12 オーナー決定: アフィリエイトを止め、PR の枠 (労働系の固定のバナーと文脈のバナー) から替えた) */}
      <RailAdSlot slot={RANKING_RAIL_MIDDLE} />
      {/* 分野の入口を中段と右レールの最後の AdSense の間に置き、広告の枠を隣り合わせにしない。分野のランキングの一覧は
          本文の「同カテゴリの関連ランキング」と重なっていたので、入口の 1 行だけにした (2026-12-25 オーナー決定) */}
      {category && (
        <RailLinksCard
          title="分野から探す"
          icon={<LayoutGrid />}
          layout="list"
          trackingSurface="ranking_category"
          items={[
            {
              id: category.key,
              trackingLabel: category.key,
              href: hrefFor("category", { categoryKey: category.key }),
              label: `${category.name}のランキング一覧`,
            },
          ]}
        />
      )}
      <PortStatisticsMapCard rankingKey={rankingKey} groupKey={rankingItem.groupKey} />
    </Suspense>
  );
}
