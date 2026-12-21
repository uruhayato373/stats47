import { ArrowRight } from "lucide-react";

import { findRankingGuidance, GUIDANCE_PLACEMENT, guidanceHref, guidanceLabel, type RankingGuidancePilot } from "../lib/ranking-guidance";

import { ProductItem } from "./ProductItem";
import { TrackedProductLink } from "./TrackedProductLink";

import type { StorefrontProduct } from "../types";

/**
 * 市区町村のランキングのページに置く、同じ指標のデータ集の案内。
 * 自社の有料商品だと分かる文にする。以前は「配布しています」と書いていて、無料の付録か広告かが読み取れなかった (#1368)。
 *
 * 台帳 ranking-guidance.json の先行試作が承認されたランキングだけ、説明文を作成例への問いかけに替え、
 * 作成例の見出しへのリンクを足す。価格と有料の表示 (下の商品カード) はどちらでも残す。
 */
export function RankingDataProduct({
  product,
  placement,
  rankingKey,
  pilots,
}: {
  readonly product: StorefrontProduct;
  readonly placement: string;
  readonly rankingKey?: string;
  /** テスト用。省略時は台帳の値 */
  readonly pilots?: readonly RankingGuidancePilot[];
}) {
  const guidance = rankingKey ? findRankingGuidance(product, rankingKey, pilots) : null;
  return (
    <section aria-label="この指標の有料データ集">
      <p className="text-sm font-semibold text-foreground">stats47の有料データ集</p>
      {guidance ? (
        <>
          <p className="mt-1 text-sm font-semibold text-foreground">{guidance.question}</p>
          <p className="mt-1 text-sm text-muted-foreground">{guidance.lead}</p>
          <TrackedProductLink
            href={guidanceHref(product, guidance)}
            label={guidanceLabel(product, guidance)}
            surface="ranking_product"
            product={product}
            placement={GUIDANCE_PLACEMENT}
            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {guidance.linkLabel}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </TrackedProductLink>
        </>
      ) : (
        <p className="mt-1 text-sm text-muted-foreground">
          この指標の長期の時系列と、地図に結合できる境界データをまとめた商品です。このページの表と地図は無料で見られます。
        </p>
      )}
      <ProductItem product={product} layout="row" surface="ranking_product" placement={placement} />
    </section>
  );
}
