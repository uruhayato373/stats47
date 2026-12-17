import { ProductItem } from "./ProductItem";

import type { StorefrontProduct } from "../types";

/**
 * 市区町村のランキングのページに置く、同じ指標のデータ集の案内。
 * 自社の有料商品だと分かる文にする。以前は「配布しています」と書いていて、無料の付録か広告かが読み取れなかった (#1368)。
 */
export function RankingDataProduct({ product, placement }: { readonly product: StorefrontProduct; readonly placement: string }) {
  return (
    <section aria-label="この指標の有料データ集">
      <p className="text-sm font-semibold text-foreground">stats47の有料データ集</p>
      <p className="mt-1 text-sm text-muted-foreground">
        この指標の長期の時系列と、地図に結合できる境界データをまとめた商品です。このページの表と地図は無料で見られます。
      </p>
      <ProductItem product={product} layout="row" surface="ranking_product" placement={placement} />
    </section>
  );
}
