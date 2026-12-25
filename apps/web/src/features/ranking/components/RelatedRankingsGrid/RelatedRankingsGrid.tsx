
import { PanelGrid } from "@stats47/components";
import { hrefFor } from "@stats47/data-configs/content/href";
import { metricShortName } from "@stats47/ranking";
import { isOk, type AreaType } from "@stats47/types";
import { ListOrdered } from "lucide-react";

import { SectionHeader, SectionIndexLink } from "@/components/section";
import { CardGrid } from "@/components/surface";

import { readRankingItemsByCategory } from "@/features/ranking/server";
import { yearCodeOf } from "@/features/survey";

import { navSurfaceProps } from "@/lib/analytics/events";

import { RelatedRankingMapLoader } from "./RelatedRankingMapLoader";
import { selectRelatedRankings, SINGLE_COLUMN_LIMIT } from "./select-related-rankings";

interface RelatedRankingsGridProps {
  /** 現在表示中の rankingKey (除外用) */
  rankingKey: string;
  /** カテゴリキー (同カテゴリ内の関連ランキング取得) */
  categoryKey?: string;
  /** areaType */
  areaType: AreaType;
  /** 表示件数 (default: 8) */
  limit?: number;
}

/**
 * 同カテゴリの関連ランキング grid (本文中段用)。注目ランキングと同じ地図付きのカードを記事と同じ格子 (CardGrid) に並べる (2026-11-26 オーナー判断)
 *
 * /ranking 詳細ページで、ほかのランキングへ行く一覧はこれ 1 つ。右レールの分野の一覧と「同じ調査のランキング」は
 * クリックが少なく重なっていたので外した (2026-12-25 オーナー決定。W49 のクリック: 本文 166・右レール 57・同じ調査 55)。
 */
export async function RelatedRankingsGrid({
  rankingKey,
  categoryKey,
  limit = 8,
}: RelatedRankingsGridProps) {
  if (!categoryKey) return null;

  const result = await readRankingItemsByCategory(categoryKey);
  if (!isOk(result)) return null;

  // 最新年の無い指標は地図を作れないので出さない (今のランキングは、近い指標を選ぶ基準なので渡す)
  const items = selectRelatedRankings(
    result.data.filter((item) => item.rankingKey === rankingKey || yearCodeOf(item.latestYear)),
    rankingKey,
    limit,
  );

  if (items.length === 0) return null;

  // カードの格子を含むセルは余白を持たないので、SectionCard に入れず、見出しと格子を別のセルにした格子の節にする (調査ハブと同じ)
  return (
    <PanelGrid as="section" aria-labelledby="related-rankings-title" {...navSurfaceProps("ranking_related")}>
      <SectionHeader
        title={<span id="related-rankings-title">同カテゴリの関連ランキング</span>}
        icon={<ListOrdered />}
        action={<SectionIndexLink href={hrefFor("category", { categoryKey })}>すべて見る</SectionIndexLink>}
        hideRule
      />
      <CardGrid>
        {items.map((item, index) => (
          <RelatedRankingMapLoader
            key={item.rankingKey}
            rankingKey={item.rankingKey}
            hook={metricShortName(item)}
            year={yearCodeOf(item.latestYear) ?? ""}
            hiddenWhenSingleColumn={index >= SINGLE_COLUMN_LIMIT}
          />
        ))}
      </CardGrid>
    </PanelGrid>
  );
}
