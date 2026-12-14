import type { AdRowCell } from "@/features/ads";
import type { AffiliateCategory } from "@/features/ads/constants/affiliate-category";


import { type Article } from "../types";

import { MDContent } from "./md-content";

import type { DataSourceEntry } from "@stats47/data-configs/data-source";

interface ArticleRendererProps {
    article: Article;
    slug: string;
    relatedArticleTitles?: Record<string, string>;
    /** 広告の段の計測に送る記事の意図軸。 */
    affiliateVertical?: AffiliateCategory | null;
    /** 広告の段 (AdSense と PR)。最後の 1 段が記事の末尾、残りが本文の h2 の前 */
    adRows?: AdRowCell[][];
    /** 図ごとの出典 (図の名前 → 出典の行)。未指定なら本文の `<data-source>` タグを描く */
    figureSources?: Record<string, readonly DataSourceEntry[]>;
}

export function ArticleRenderer({
    article,
    slug,
    relatedArticleTitles,
    affiliateVertical,
    adRows,
    figureSources,
}: ArticleRendererProps) {
    return (
        <MDContent
            source={article.content}
            slug={slug}
            relatedArticleTitles={relatedArticleTitles}
            affiliateVertical={affiliateVertical}
            adRows={adRows}
            figureSources={figureSources}
        />
    );
}
