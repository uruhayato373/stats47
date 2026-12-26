import { THEME_CATALOGS } from '@stats47/data-configs/theme-catalog';
import { LayoutGrid } from 'lucide-react';

import { RailRowKindIcon } from '@/components/rail';

import { RelatedContentNavigation } from '@/features/content-navigation/RelatedContentNavigation';
import { readRankingRelatedArticles } from '@/features/content-navigation/server';
import { themeMetricAnchorId } from '@/features/theme-dashboard/anchors';

/** テーマの行の左端に、種類 (テーマ) の色付きの四角を置く (調査・ランキングの行と見分ける) */
function themeRowIcon() {
  return <RailRowKindIcon kind="theme" />;
}

/** この指標を使うテーマ。テーマが無い指標では何も出さない。行き先はテーマの中のこの指標の場所 (県のページへ移っても hash は残る) */
export function RankingThemeLinks({ rankingKey }: { rankingKey: string }) {
  return (
    <RelatedContentNavigation
      title="関連するテーマ"
      icon={<LayoutGrid />}
      itemIcon={themeRowIcon}
      sourceId={`ranking:${rankingKey}`}
      kinds={['theme']}
      limit={3}
      surface="ranking_theme"
      hashFor={(item) => {
        const catalog = THEME_CATALOGS[item.key];
        return catalog ? themeMetricAnchorId(catalog, rankingKey) : undefined;
      }}
    />
  );
}

/**
 * 右レールのテーマ。関連記事が無い指標は、本文の下に積む幅では記事の枠 (RelatedArticlesCard の body) に
 * テーマを出すので、ここは広い画面だけにして同じ行き先を 2 回出さない。
 */
export async function RankingThemeRail({ rankingKey }: { rankingKey: string }) {
  const links = <RankingThemeLinks rankingKey={rankingKey} />;
  const hasArticles = (await readRankingRelatedArticles(rankingKey)).length > 0;
  return hasArticles ? links : <div className="hidden rail:contents">{links}</div>;
}
