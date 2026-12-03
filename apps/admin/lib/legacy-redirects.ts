/**
 * 旧 URL → 新 URL の転送表。2026-12-03 に「領域 id = 管理画面の URL の先頭」へ切り直した (data/business/domains.json の navRules)。
 * ブックマークと文書の古いリンクのために残す一時転送で、クエリは Next の redirects がそのまま引き継ぐ。
 * next.config.ts の redirects() と、転送先のページが実在するかのテスト (tests/unit/legacy-redirects.test.ts) が読む。
 * /todo?f=<層> はクエリで行き先が変わるので、ここではなく app/todo/page.tsx が転送する。
 * 並びは上から先に当たる (例: /sns/geo-plan を /sns/:id より前に置く)。
 */
export type LegacyRedirect = { source: string; destination: string };

export const LEGACY_REDIRECTS: readonly LegacyRedirect[] = [
  // 戦略
  { source: "/dashboard", destination: "/strategy/status" },
  { source: "/revenue", destination: "/strategy/revenue" },
  { source: "/strategy/issue-map", destination: "/strategy" },
  { source: "/strategy/business-plan", destination: "/strategy" },
  { source: "/strategy/doc/:id", destination: "/strategy" },
  // 計画 (週次・月次のレビュー記録は計画の隣へ)
  { source: "/strategy/reviews/:cadence(weekly|monthly)", destination: "/plan/reviews/:cadence" },
  // 広告 (旧 アフィリエイト)
  { source: "/affiliate", destination: "/ads/results" },
  { source: "/affiliate/:page(placements|layout|programs)", destination: "/ads/:page" },
  // 商品
  { source: "/strategy/products", destination: "/product/ledger" },
  { source: "/product/note-plan", destination: "/product/ledger" },
  { source: "/strategy/competitors", destination: "/product/competitors" },
  // サイト
  { source: "/quality/page-audit", destination: "/site/page-audit" },
  { source: "/quality/layout-review", destination: "/site/layout-review" },
  // チャネル (旧 SNS と、商品の下にあった note・Kindle)
  { source: "/product/status", destination: "/channel/status" },
  { source: "/sns/geo-plan", destination: "/content/geo" },
  { source: "/sns", destination: "/channel" },
  { source: "/sns/:id", destination: "/channel/:id" },
  { source: "/buzz-map", destination: "/channel/buzz-map" },
  { source: "/content/note/:rest*", destination: "/channel/note/:rest*" },
  { source: "/content/kindle/:rest*", destination: "/channel/kindle/:rest*" },
  { source: "/content/:channel(x|instagram)", destination: "/channel/:channel" },
  // コンテンツ
  { source: "/product/content-quality", destination: "/content/quality" },
  { source: "/ops/image-templates/:rest*", destination: "/content/image-templates/:rest*" },
  { source: "/ops/image-library", destination: "/content/image-library" },
  { source: "/data/geo", destination: "/content/geo" },
  { source: "/content/geo-posts", destination: "/content/geo" },
  // データ
  { source: "/research", destination: "/data/research" },
  { source: "/quality/catalog-audit", destination: "/data/catalog-audit" },
  { source: "/quality/theme-viewpoints", destination: "/data/theme-viewpoints" },
  // 管理
  { source: "/quality", destination: "/ops/quality" },
];
