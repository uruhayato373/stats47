/**
 * 導線名の無かった上位の部品に導線名を付けた (NAV-CLICK-COVERAGE-01・2026-10-19)。
 * W41 の計測で nav_click の 53.9% が導線名なし (unlabeled) で、どの部品から回遊したかが読めなかった。
 * 守ること: 部品を描画したとき、中のサイト内リンクを共通のクリック監視が unlabeled ではなく部品の導線名で送る。
 */
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OperatorProfileCard } from "@/features/ads/components/OperatorProfileCard";
import { GeoContentPublicationSection } from "@/features/geo-analysis/components/GeoContentPublicationSection";
import { GeoSourceLinkCard } from "@/features/geo-analysis/components/GeoSourceLinkCard";
import { manifestFixture } from "@/features/geo-analysis/lib/__tests__/geo-manifest-fixture";
import { CategoryRankingTable } from "@/features/ranking/components/CategoryRankingList/CategoryRankingListClient";
import { CorrelationSectionClient } from "@/features/ranking/components/CorrelationSection/CorrelationSectionClient";

import { navSurfaceProps } from "@/lib/analytics/events";

import { resolveNavClick } from "../NavClickTracker";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

const LOCATION = {
  href: "http://localhost:3000/ranking/foo",
  origin: "http://localhost:3000",
  pathname: "/ranking/foo",
};

function surfacesOf(container: HTMLElement): string[] {
  return [...container.querySelectorAll("a[href]")].map(
    (anchor) => resolveNavClick(anchor, LOCATION)?.surface ?? "(not sent)",
  );
}

describe("導線名を付けた部品", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("navSurfaceProps は共通のクリック監視が読む data-nav-surface を返す", () => {
    expect(navSurfaceProps("ranking_table")).toEqual({ "data-nav-surface": "ranking_table" });
  });

  it("相関が高い指標のリンクは、ランキングを ranking_correlation で送る", () => {
    const { container } = render(
      <CorrelationSectionClient
        groups={{ positive: [
          {
            rankingKey: "bar",
            title: "別の指標",
            populationAdjustedR: 0.7,
          },
        ], negative: [] }}
      />,
    );
    const surfaces = surfacesOf(container);
    expect(surfaces.length).toBeGreaterThanOrEqual(1);
    expect(new Set(surfaces)).toEqual(new Set(["ranking_correlation"]));
  });

  it("カテゴリのランキング一覧のリンクは category_ranking_list で送る", () => {
    const { container } = render(
      <CategoryRankingTable
        items={[
          {
            rankingKey: "bar",
            areaType: "prefecture",
            title: "別の指標",
            latestYear: "2024",
            unit: "%",
          },
        ]}
      />,
    );
    const rankingLinks = [...container.querySelectorAll('a[href="/ranking/bar"]')];
    expect(rankingLinks.length).toBe(1);
    expect(resolveNavClick(rankingLinks[0], LOCATION)?.surface).toBe("category_ranking_list");
  });

  // Geo への導線 (2026-11-14)。10-20〜10-31 の導線名なし 4,530 件のうち行き先が geo のものが 1,085 件あり、
  // 開発サーバーの HTML で数えると /geo のページ本文のリンクはほぼすべて導線名を持っていなかった
  it("運営者のカードの「運営者について」のリンクは operator_profile で送る (2026-11-24。体験記のリンクは 2026-12-02 に外した)", () => {
    const { container } = render(<OperatorProfileCard />);
    expect(surfacesOf(container)).toEqual(["operator_profile"]);
  });

  it("単体 GIS へのカードのリンクは geo_layer_list で送る", () => {
    const { container } = render(<GeoSourceLinkCard dataId="A52" name="砂防指定地" version="2023" />);
    expect(surfacesOf(container)).toEqual(["geo_layer_list"]);
  });

  it("分析ページの「再現・検証データ」のサイト内リンクは geo_evidence で送り、外部の JSON は送らない", () => {
    const { container } = render(
      <GeoContentPublicationSection
        slug="population-flood-risk"
        prefCode2="28"
        manifest={manifestFixture("population-flood-risk")}
      />,
    );
    const internal = [...container.querySelectorAll('a[href^="/geo/"]')];
    expect(internal.length).toBeGreaterThanOrEqual(3);
    expect(new Set(internal.map((anchor) => resolveNavClick(anchor, LOCATION)?.surface))).toEqual(
      new Set(["geo_evidence"]),
    );
    const external = [...container.querySelectorAll('a[href^="http"]')];
    expect(external.length).toBeGreaterThanOrEqual(1);
    expect(external.every((anchor) => resolveNavClick(anchor, LOCATION) === null)).toBe(true);
  });
});
