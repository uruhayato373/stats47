// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkGuidanceRoutes, findRankingGuidance, type RankingGuidancePilot } from "../../lib/ranking-guidance";
import { findStorefrontProduct, STOREFRONT_PRODUCTS } from "../../storefront";
import { RankingDataProduct } from "../RankingDataProduct";

const ROOT = path.resolve(__dirname, "../../../../../../..");
const ledger = JSON.parse(fs.readFileSync(path.join(ROOT, "data/products/ranking-guidance.json"), "utf8")) as { pilots: RankingGuidancePilot[] };
const muni = findStorefrontProduct("data-muni-manufacturing")!;
const approved: RankingGuidancePilot = { ...ledger.pilots[0], enabled: true, approval: { approvedBy: "テスト", approvedOn: "2026-12-21" } };

describe("ランキングの商品案内の問いかけ (先行試作)", () => {
  const gtag = vi.fn();
  beforeEach(() => { vi.stubGlobal("gtag", gtag); gtag.mockClear(); sessionStorage.clear(); });
  afterEach(() => vi.unstubAllGlobals());

  it("台帳の既定 (enabled: false・approval: null) では既存の案内のまま", () => {
    expect(ledger.pilots.every((p) => p.enabled === false && p.approval === null)).toBe(true);
    render(<RankingDataProduct product={muni} placement="municipality_ranking_product" rankingKey="manufacturing-shipment-amount" />);
    expect(screen.queryByText(ledger.pilots[0].linkLabel)).toBeNull();
    expect(screen.getByText(/長期の時系列と、地図に結合できる境界データ/)).toBeTruthy();
  });

  it("承認済みの対象ランキングだけ問いかけを出し、作成例の見出しへ UTM なしで飛ぶ。価格の表示は残す", () => {
    render(<RankingDataProduct product={muni} placement="municipality_ranking_product" rankingKey="manufacturing-shipment-amount" pilots={[approved]} />);
    const link = screen.getByText(approved.linkLabel).closest("a")!;
    expect(link.getAttribute("href")).toBe(`/products/${muni.slug}#example-${approved.exampleId}`);
    expect(link.getAttribute("href")).not.toMatch(/utm_/);
    expect(screen.getByText(approved.question)).toBeTruthy();
    expect(screen.getByText(new RegExp(`${muni.priceYen.toLocaleString("ja-JP")}円`))).toBeTruthy();
    fireEvent.click(link);
    const nav = gtag.mock.calls.find((c) => c[1] === "nav_click")![2];
    expect(nav.nav_label).toBe(`${muni.id}:example-${approved.exampleId}`);
    expect(nav.nav_surface).toBe("ranking_product");
    expect(JSON.parse(sessionStorage.getItem("stats47:product-placement")!)[muni.slug]).toBe("municipality_ranking_guidance");
  });

  it("対象外のランキング・承認の無い enabled・別の商品では出さない", () => {
    expect(findRankingGuidance(muni, "manufacturing-shipment", [approved])).toBeNull();
    expect(findRankingGuidance(muni, "manufacturing-shipment-amount", [{ ...approved, approval: null }])).toBeNull();
    expect(findRankingGuidance(muni, "manufacturing-shipment-amount", [{ ...approved, enabled: false }])).toBeNull();
    expect(findRankingGuidance(findStorefrontProduct("data-p-09")!, "manufacturing-shipment-amount", [approved])).toBeNull();
    render(<RankingDataProduct product={muni} placement="municipality_ranking_product" pilots={[approved]} />);
    expect(screen.queryByText(approved.linkLabel)).toBeNull();
  });

  it("全商品の入口: 販売先の ID が取れ、作成例の見出しに着地でき、問いかけの対象が同じ商品を案内する", () => {
    const evidenceDir = path.join(ROOT, "data/products/landing-evidence");
    const examples = Object.fromEntries(fs.readdirSync(evidenceDir).map((f) => {
      const e = JSON.parse(fs.readFileSync(path.join(evidenceDir, f), "utf8")) as { productId: string; examples: { id: string }[] };
      return [e.productId, e.examples.map((x) => x.id)];
    }));
    const ids = Object.keys(examples);
    expect(ids.length).toBe(14);
    const results = checkGuidanceRoutes(ids, examples, ledger.pilots);
    expect(results.filter((r) => !r.passed)).toEqual([]);
    expect(results.every((r) => r.routes >= 1)).toBe(true);
    // 検査器が壊れた入口を見逃さない
    const broken = checkGuidanceRoutes(["MUNI-MANUFACTURING"], { "MUNI-MANUFACTURING": ["no-such-example"] }, [{ ...approved, approval: null }]);
    expect(broken[0].failures.join("\n")).toMatch(/no-such-example[\s\S]*承認の無い表示/);
    expect(STOREFRONT_PRODUCTS.length).toBeGreaterThanOrEqual(14);
  });
});
