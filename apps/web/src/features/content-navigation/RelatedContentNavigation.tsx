import type { ReactNode } from 'react';


import { ContentNavigation } from '@/components/rail/ContentNavigation';

import type { NavSurface } from '@/lib/analytics/events';

import { readContentRecommendations } from './server';

import type { ContentContext, ContentRecommendation } from '@stats47/data-configs/content/navigation';

/** `icon` は見出しの左のアイコン (RailLinksCard の icon)。省略時は RailLinksCard の既定。 */
export async function RelatedContentNavigation({
  title,
  surface,
  icon,
  itemIcon,
  hashFor,
  ...context
}: ContentContext & {
  title: string;
  surface: NavSurface;
  icon?: ReactNode;
  /** 各行の左端のアイコン */
  itemIcon?: (item: ContentRecommendation) => ReactNode;
  /** 行き先のページの中の位置 (先頭の # は付けない)。見ていた指標の場所へ着かせる。クエリは使わない */
  hashFor?: (item: ContentRecommendation) => string | undefined;
}) {
  const recommended = await readContentRecommendations(context);
  const items = hashFor
    ? recommended.map((item) => {
        const hash = hashFor(item);
        return hash ? { ...item, href: `${item.href}#${hash}` } : item;
      })
    : recommended;
  return <ContentNavigation title={title} surface={surface} icon={icon} itemIcon={itemIcon} items={items} />;
}
