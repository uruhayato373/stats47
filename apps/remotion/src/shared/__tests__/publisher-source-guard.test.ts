import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// 発行元 (stats47・stats47.jp = SITE.domain / SITE.name) を画像に描くコードを、今も使う経路で増やさない
// (.claude/rules/chart-image-copy.md・IMAGE-PUBLISHER-REMOVAL-01)。
// 描画結果の検査は data-card-copy / publisher-copy / footer-copy / all47-svg / tile-change が持つ。
// これは描画の検査が届かない経路 (地図・ランキングのカルーセル・Geo) の「ソースに書かない」ガード。
const SRC = path.resolve(__dirname, "../..");

/** 今も使う経路: 発行元を描かない */
const LIVE = [
  "features/ranking-instagram/CoverSlide.tsx",
  "features/geo-x/GeoInsightCard.tsx",
  "features/data-cards/DataCard.tsx",
  "shared/components/maps/ChoroplethMapStill.tsx",
  "shared/components/maps/TileGridMapScene.tsx",
  "shared/components/tables/RankingTable.tsx",
  "shared/components/tables/RankingTableSlide.tsx",
  "features/ig-series/IgSeriesFooter.tsx",
];

/**
 * 発行元を残している経路。増やすときはここを変える (= 判断を記録する)。
 * - area-profile-instagram / compare-instagram: Studio のプレビュー (Root.tsx) だけで、レンダー script・投稿の呼び出しが無い旧 composition。過去画像の再現用で対象外
 * - CTASlide / ReelLastPage / SiteIntro: CTA・導入の画面。発行元を残すかはオーナー判断待ち
 */
const EXEMPT = [
  "features/area-profile-instagram/AreaProfileCoverSlide.tsx",
  "features/area-profile-instagram/AreaProfileDetailSlide.tsx",
  "features/compare-instagram/ComparisonCoverSlide.tsx",
  "features/compare-instagram/ComparisonDetailSlide.tsx",
  "shared/components/cta/CTASlide.tsx",
  "shared/components/cta/ReelLastPage.tsx",
  "features/site-intro/SiteIntro.tsx",
];

const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const PUBLISHER = /SITE\.(?:domain|name)|(?<![@\w])stats47(?!\w)/i;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    if (n === "__tests__" || n === "node_modules") return [];
    return statSync(p).isDirectory() ? walk(p) : /\.tsx$/.test(n) ? [p] : [];
  });
}

describe("発行元の描画をソースに書かない", () => {
  for (const f of LIVE) {
    it(`${f}`, () => {
      expect(strip(readFileSync(path.join(SRC, f), "utf8"))).not.toMatch(PUBLISHER);
    });
  }

  it("SITE.domain を描く tsx は EXEMPT に載っているものだけ", () => {
    const found = walk(SRC)
      .filter((p) => /SITE\.domain/.test(strip(readFileSync(p, "utf8"))))
      .map((p) => path.relative(SRC, p).split(path.sep).join("/"))
      .sort();
    const known = new Set(EXEMPT);
    expect(found.filter((f) => !known.has(f))).toEqual([]);
  });
});
