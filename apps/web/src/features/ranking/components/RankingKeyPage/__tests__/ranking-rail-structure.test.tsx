import { Children, isValidElement, type ReactElement } from "react";

import { describe, expect, it, vi } from "vitest";

import { RailLinksCard } from "@/components/rail";

import { RailAdSlot } from "@/features/ads";

import { SurveyCard } from "../../RankingSidebar/SurveyCard";
import { RankingPageSidebarSection } from "../RankingPageSidebarSection";

vi.mock("@/features/ads", () => ({ RailAdSlot: () => null }));
vi.mock("@/features/blog/server", () => ({ readNavigationArticlesFromR2: async () => [] }));
vi.mock("../../RankingSidebar/RelatedArticlesCard", () => ({ RelatedArticlesCard: () => null }));

function railChildren(category: { key: string; name: string } | null) {
  const tree = RankingPageSidebarSection({
    rankingKey: "total-population",
    areaType: "prefecture",
    rankingItem: {},
    surveys: [{ id: "census", name: "国勢調査" }],
    category,
  });
  return Children.toArray(tree.props.children).filter(isValidElement) as ReactElement<Record<string, unknown>>[];
}

describe("RANKING-FIRST-VIEW-RELEASE-01: ランキングの一覧は本文の 1 つだけにする", () => {
  it("右レールには出典の調査と分野の入口 1 行だけを出し、ランキングへのリンクを並べない", () => {
    const children = railChildren({ key: "population", name: "人口・世帯" });
    expect(children.some((child) => child.type === SurveyCard)).toBe(true);
    const links = children.filter((child) => child.type === RailLinksCard);
    expect(links).toHaveLength(1);
    expect(links[0]!.props.items).toEqual([
      expect.objectContaining({ href: "/category/population", label: "人口・世帯のランキング一覧" }),
    ]);
  });

  it("広告の枠の間に中身を置き、最後の追従する広告とも隣り合わせにしない", () => {
    const children = railChildren({ key: "population", name: "人口・世帯" });
    const ads = children.flatMap((child, index) => (child.type === RailAdSlot ? [index] : []));
    expect(ads).toHaveLength(2);
    expect(children.slice(ads[0]! + 1, ads[1]).some((child) => child.type === SurveyCard)).toBe(true);
    expect(children.slice(ads[1]! + 1).some((child) => child.type === RailLinksCard)).toBe(true);
  });
});
