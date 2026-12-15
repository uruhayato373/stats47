interface RankingPageHeadAssetsProps {
  structuredData: object;
}

/** ページの JSON-LD (Dataset)。FAQPage は画面の FAQ と同じ 1 組を RankingFaqSection が出す */
export function RankingPageHeadAssets({ structuredData }: RankingPageHeadAssetsProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
