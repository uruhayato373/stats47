/**
 * ランキングの商品案内を「作成例への問いかけ」に替える先行試作 (DATA-PACK-ROLLOUT-01 PHASE 6)。
 * 台帳 data/products/ranking-guidance.json の pilot が enabled かつ approval (運営者の承認) を持つときだけ出す。
 * どちらかが欠ければ既存の案内 (商品名・用途・価格) のまま。戻すときは台帳の enabled を false にする。
 *
 * 計測: 問いかけのリンクは置き場所 municipality_ranking_guidance・nav_label `<商品ID>:example-<見本ID>` で送り、
 * 既存の商品カード (municipality_ranking_product・`<商品ID>:<商品名>`) と表示・クリックを分けて数える。
 * サイト内のリンクに UTM は付けない (流入元を上書きしないため)。
 */
import { hrefFor } from "@stats47/data-configs/content/href";

import { productReferralOf } from "@/lib/analytics/events";

import guidanceLedger from "../../../../../../data/products/ranking-guidance.json";
import {
  STOREFRONT_PRODUCTS,
  findDataProductForMunicipalityRanking,
  findDataProductForRanking,
} from "../storefront";

import type { StorefrontProduct } from "../types";

export interface RankingGuidancePilot {
  readonly productId: string;
  readonly exampleId: string;
  readonly enabled: boolean;
  readonly scope: "municipality-ranking";
  readonly rankingKeys: readonly string[];
  readonly question: string;
  readonly lead: string;
  readonly linkLabel: string;
  readonly approval: { readonly approvedBy: string; readonly approvedOn: string } | null;
  readonly restore: string;
  readonly decidedBy: string;
}

export const GUIDANCE_PLACEMENT = "municipality_ranking_guidance";
const PILOTS = guidanceLedger.pilots as readonly RankingGuidancePilot[];

/** 表示してよい問いかけ。対象外・非表示・未承認は null (既存の案内を出す) */
export function findRankingGuidance(
  product: Pick<StorefrontProduct, "id">,
  rankingKey: string,
  pilots: readonly RankingGuidancePilot[] = PILOTS,
): RankingGuidancePilot | null {
  const pilot = pilots.find((p) => p.productId === product.id && p.scope === "municipality-ranking" && p.rankingKeys.includes(rankingKey));
  return pilot && pilot.enabled && pilot.approval ? pilot : null;
}

export function guidanceHref(product: Pick<StorefrontProduct, "slug">, pilot: Pick<RankingGuidancePilot, "exampleId">): string {
  return `${hrefFor("product", { slug: product.slug })}#example-${pilot.exampleId}`;
}

export const guidanceLabel = (product: Pick<StorefrontProduct, "id">, pilot: Pick<RankingGuidancePilot, "exampleId">) => `${product.id}:example-${pilot.exampleId}`;

/** ランキング分類の対応 (storefront.ts の CATEGORY_DATA_PRODUCTS と同じ入口)。検査で入口の数を数えるために使う */
const RANKING_CATEGORIES = [
  "population", "laborwage", "tourism", "administrativefinancial", "socialsecurity", "educationsports", "landweather",
  "commercial", "agriculture", "miningindustry", "economy", "construction", "energy", "ict", "safetyenvironment", "infrastructure",
] as const;
const MUNICIPALITY_KEYS = ["manufacturing-shipment-amount", "manufacturing-shipment"] as const;

export interface GuidanceRouteCheck {
  readonly productId: string;
  readonly passed: boolean;
  readonly routes: number;
  readonly failures: string[];
}

/**
 * 全商品の入口の検査。商品ごとに、案内が出る入口 (ランキング分類・市区町村ランキング・商品一覧) と、
 * 行き先・計測 (販売先の ID が取れる・nav_label が商品IDで始まる・UTM が無い)・作成例の見出しへの着地を確かめる。
 */
export function checkGuidanceRoutes(
  productIds: readonly string[],
  examplesByProduct: Readonly<Record<string, readonly string[]>>,
  pilots: readonly RankingGuidancePilot[] = PILOTS,
): GuidanceRouteCheck[] {
  return productIds.map((productId) => {
    const failures: string[] = [];
    const product: StorefrontProduct | undefined = STOREFRONT_PRODUCTS.find((p) => p.id === productId);
    if (!product) return { productId, passed: false, routes: 0, failures: ["サイトの商品一覧に無い"] };
    const href = hrefFor("product", { slug: product.slug });
    let routes = 1; // 商品一覧 (/products)
    routes += RANKING_CATEGORIES.filter((c) => findDataProductForRanking("x", c)?.id === productId).length;
    if (findDataProductForRanking("beef-consumption-expenditure", null)?.id === productId) routes += 1;
    routes += MUNICIPALITY_KEYS.filter((k) => findDataProductForMunicipalityRanking(k)?.id === productId).length;
    if (!productReferralOf(product.externalUrl)) failures.push("販売先の URL から商品キーを取れない (表示・販売先クリックを数えられない)");
    if (/utm_/i.test(href)) failures.push("サイト内のリンクに UTM がある");
    const sectionIds = new Set((product.showcase ?? []).map((s) => s.id).filter(Boolean));
    for (const ex of examplesByProduct[productId] ?? []) if (!sectionIds.has(ex)) failures.push(`作成例 ${ex} の見出し (#example-${ex}) が商品ページに無い`);
    for (const pilot of pilots.filter((p) => p.productId === productId)) {
      if (!sectionIds.has(pilot.exampleId)) failures.push(`問いかけの行き先 #example-${pilot.exampleId} が商品ページに無い`);
      for (const k of pilot.rankingKeys) if (findDataProductForMunicipalityRanking(k)?.id !== productId) failures.push(`問いかけの対象 ${k} のランキングがこの商品を案内しない`);
      if (!pilot.question.trim() || !pilot.lead.trim() || !pilot.linkLabel.trim()) failures.push("問いかけの文が欠けている");
      if (!guidanceLabel(product, pilot).startsWith(`${productId}:`)) failures.push("クリックを商品に帰属できない");
      if (pilot.enabled && !pilot.approval) failures.push("承認の無い表示 (enabled なのに approval が無い)");
    }
    return { productId, passed: failures.length === 0, routes, failures };
  });
}
