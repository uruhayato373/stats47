/**
 * テーマのページの中の位置 (hash)。ランキングのページからテーマへ移るとき、見ていた指標の場所へ着くようにする
 * (GROWTH-QUEUE B3・2026-12-26)。id を付ける側 (ThemeMetricsDashboard) と同じ規則をここ 1 か所に置く。
 */
import type { CatalogMetricGroup } from '@stats47/data-configs/theme-catalog';

export const themePanelId = (themeKey: string, panelKey: string) => `theme-${themeKey}-panel-${panelKey}`;
export const themeChapterId = (chapterKey: string) => `theme-section-${chapterKey}`;
/** 数値タイル (view "tiles") は指標ごとにパネルを分ける。そのパネルの key */
export const themeTilePanelKey = (groupKey: string, rankingKey: string) => `${groupKey}--${rankingKey}`;

interface AnchorCatalog {
  key: string;
  metricGroups?: readonly CatalogMetricGroup[];
  sections?: readonly { key: string; metricGroupKeys: readonly string[] }[];
}

/** 指標を載せている場所の id。テーマの指標のまとまりに無い指標は undefined (ページの先頭へ着く) */
export function themeMetricAnchorId(catalog: AnchorCatalog, rankingKey: string): string | undefined {
  const group = catalog.metricGroups?.find((candidate) => candidate.rankingKeys.includes(rankingKey));
  if (!group) return undefined;
  if (group.view === 'tiles') return themePanelId(catalog.key, themeTilePanelKey(group.key, rankingKey));
  // 章の中の表は表ごとの id を持たないので、章の先頭へ着く
  const chapter = group.view === 'table'
    ? catalog.sections?.find((section) => section.metricGroupKeys.includes(group.key))
    : undefined;
  return chapter ? themeChapterId(chapter.key) : themePanelId(catalog.key, group.key);
}
