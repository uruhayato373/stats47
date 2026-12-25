// @vitest-environment node
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";

import { describe, expect, it } from "vitest";

const PROJECT_ROOT = resolve(import.meta.dirname, "../../../../../..");

const source = (relativePath: string) =>
  readFileSync(resolve(PROJECT_ROOT, relativePath), "utf8");

function runPlacementGuard(blogPage: string) {
  const require = createRequire(import.meta.url);
  const messages: string[] = [];
  const exit = {};
  let status = 0;
  try {
    runInNewContext(source("apps/web/scripts/lib/check-ad-placement.cjs"), {
      require: (id: string) => id === "fs" ? {
        ...require("node:fs"),
        readFileSync: (path: string, encoding: BufferEncoding) =>
          path === resolve(PROJECT_ROOT, "apps/web/src/app/blog/[slug]/page.tsx")
            ? blogPage : readFileSync(path, encoding),
      } : require(id),
      process: { env: { STATS47_SCAN_ROOT: PROJECT_ROOT }, exit: (code: number) => { status = code; throw exit; } },
      console: { log: (message: string) => messages.push(message), error: (message: string) => messages.push(message) },
    });
  } catch (error) {
    if (error !== exit) throw error;
  }
  return { status, messages: messages.join("\n") };
}

describe("right rail banner contract", () => {
  // 2026-11-12: blog の右レールの PR のバナーは AdSense に替えた。画像バナーは必須でなくなり、
  // 宣伝カードやテキスト広告を右レールに置くと止まることを確かめる
  it("placement guard accepts the blog rail and detects non-banner PR components", () => {
    const blogPage = source("apps/web/src/app/blog/[slug]/page.tsx");
    expect(runPlacementGuard(blogPage).status).toBe(0);
    const withCard = runPlacementGuard(
      blogPage.replace("<OperatorProfileCard />", "<OperatorProfileCard />\n            <FurusatoNozeiCard />"),
    );
    expect(withCard.status).toBe(1);
    expect(withCard.messages).toContain("右レールに画像バナー契約外の PR component がある: FurusatoNozeiCard");
    // 配置ガードを 2 回実行する。Windows では 1 回 25 秒かかることがあり、並行すると 60 秒を超える (2026-12-25 実測)
  }, 180_000);

  // 共通右レールの固定の PR は 2026-10-30 に外した (呼び出し元が出しておらず、残すと AdSense と隣り合う)。
  // 文字の宣伝カードを置かない制約は残す
  it("shared right rails do not render text promo cards", () => {
    const rightRail = source(
      "apps/web/src/components/rail/RightRailWidgets.tsx",
    );

    expect(rightRail).not.toContain("TechSchoolPromoCard");
    expect(rightRail).not.toContain("FurusatoNozeiCard");
  });

  // 2026-11-12 オーナー決定: ランキングの右レールの PR の枠は AdSense (中段) に替えた。テキスト広告・宣伝カードも置かない
  it("ranking right rails show the middle AdSense instead of affiliate banners", () => {
    const rankingRail = source(
      "apps/web/src/features/ranking/components/RankingKeyPage/RankingPageSidebarSection.tsx",
    );

    expect(rankingRail).toContain("<RailAdSlot slot={RANKING_RAIL_MIDDLE} />");
    expect(rankingRail).not.toContain("<SidebarPromoBanner");
    expect(rankingRail).not.toContain("<AffiliateAdSlot");
    expect(rankingRail).not.toContain("FurusatoNozeiCard");
  });

  // PR 表記は BannerAd が持つ (2026-10-08)。呼び出し側で PR や装飾を重ねない
  it("image affiliate placements do not add their own PR copy or card chrome", () => {
    const fixedBanner = source("apps/web/src/features/ads/components/SidebarPromoBanner.tsx");
    const affiliateSlot = source("apps/web/src/features/ads/components/AffiliateAdSlot.tsx");
    const bannerBranchStart = affiliateSlot.indexOf("banners.map");
    const bannerBranchEnd = affiliateSlot.indexOf("// 2. テキスト広告");
    const bannerBranch = affiliateSlot.slice(bannerBranchStart, bannerBranchEnd);

    expect(fixedBanner).toContain("<BannerAd");
    expect(fixedBanner).not.toContain("<SurfaceCard");
    expect(fixedBanner).not.toContain(">PR<");
    expect(bannerBranchStart).toBeGreaterThan(-1);
    expect(bannerBranchEnd).toBeGreaterThan(bannerBranchStart);
    expect(bannerBranch).toContain("<BannerAd");
    expect(bannerBranch).not.toContain("<SurfaceCard");
  });

  // 2026-11-12 オーナー決定: blog の右レールは上段の AdSense と、最後の追従する 300×600。PR のバナー・テキスト広告は置かない
  it("blog right rails show the top AdSense and the sticky 300x600 instead of affiliate banners", () => {
    const blogPage = source("apps/web/src/app/blog/[slug]/page.tsx");
    const railStart = blogPage.indexOf("const rail = (");
    const railEnd = blogPage.indexOf("// レール末尾", railStart);
    const railSource = blogPage.slice(railStart, railEnd);

    expect(railStart).toBeGreaterThan(-1);
    expect(railEnd).toBeGreaterThan(railStart);
    expect(railSource).toContain("<RailAdSlot slot={BLOG_RAIL} />");
    expect(railSource).toContain("<RailAdSlot slot={BLOG_RAIL_STICKY} sticky />");
    // 追従は右レールの最後の 1 つだけ (Google: 同時に見える追従広告は 1 つ)
    expect(railSource.match(/<RailAdSlot[^>]*\bsticky\b/g)).toHaveLength(1);
    expect(railSource).not.toContain("<BannerAd");
    expect(railSource).not.toContain("BlogSidebarTextAds");
    expect(railSource).not.toContain("FurusatoNozeiCard");
  });
});
