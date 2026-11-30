import { readFileSync } from "node:fs";
import path from "node:path";

import { Children, isValidElement, type ReactElement } from "react";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SameSurveyRankings, SurveyCard } from "../../RankingSidebar/SurveyCard";
import { RankingPageSidebarSection } from "../RankingPageSidebarSection";

vi.mock("@/features/ads", () => ({ RailAdSlot: () => null }));
vi.mock("@/features/theme-dashboard/server", () => ({ listRelatedThemesForRankingKeys: () => [] }));
vi.mock("@/features/blog/server", () => ({ readNavigationArticlesFromR2: async () => [] }));
vi.mock("../../RankingSidebar", () => ({ RankingItemsSidebar: () => null }));
vi.mock("../../RankingSidebar/PortStatisticsMapCard", () => ({ PortStatisticsMapCard: () => null }));
vi.mock("../../RankingSidebar/RelatedArticlesCard", () => ({ RelatedArticlesCard: () => null }));

const items = [
  { rankingKey: "ranking-a", title: "ランキングA", top1: "1位 東京都 10万人" },
  { rankingKey: "ranking-b", title: "ランキングB", top1: null },
];

describe("RANKING-RAIL-CIRCULATION-01: 同じ調査のランキングを右レールの追従広告の上へ置く", () => {
  it("右レールの最後 (追従する広告の直上) に置き、本文の横のときだけ出す", () => {
    const tree = RankingPageSidebarSection({
      rankingKey: "total-population",
      areaType: "prefecture",
      rankingItem: { categoryKey: "population" },
      surveys: [{ id: "census", name: "国勢調査" }],
      surveyRelatedItems: items,
    });
    const children = Children.toArray(tree.props.children).filter(isValidElement) as ReactElement[];
    const last = children[children.length - 1]!;
    expect(last.type).toBe(SameSurveyRankings);

    // 追従する広告は sections.sidebar の直後 (= このカードのすぐ下)
    const clientSrc = readFileSync(
      path.resolve(import.meta.dirname, "../RankingKeyPageClient.tsx"),
      "utf8",
    );
    expect(clientSrc).toMatch(
      /\{sections\.sidebar\}\s*<RailAdSlot slot=\{RANKING_PAGE_TABLE_SIDE\} sticky \/>/,
    );

    const html = renderToStaticMarkup(<SameSurveyRankings surveyName="国勢調査" items={items} />);
    expect(html).toContain("同じ調査のランキング");
    expect(html).toContain("hidden rail:contents"); // 狭い幅では出さない
    expect(html).toContain('data-nav-surface="ranking_same_survey"');
    expect(html).toContain('data-nav-label="ranking-a"');
    expect(html).toContain('data-nav-label="ranking-b"');
    expect(html).toContain('href="/ranking/ranking-a"');
  });

  it("調査・一覧が無ければ出さない", () => {
    expect(SameSurveyRankings({ surveyName: "国勢調査", items: [] })).toBeNull();
    expect(SameSurveyRankings({ surveyName: undefined, items })).toBeNull();
  });

  it("狭い幅は従来どおり調査のカードの中に残し、広い画面では隠して二重に出さない", () => {
    const html = renderToStaticMarkup(
      <SurveyCard surveys={[{ id: "census", name: "国勢調査" }]} relatedItems={items} />,
    );
    expect(html).toContain('class="rail:hidden"');
    expect(html).toContain("国勢調査のほかのランキング");
    expect(html).toContain('data-nav-label="ranking-a"');
  });
});
