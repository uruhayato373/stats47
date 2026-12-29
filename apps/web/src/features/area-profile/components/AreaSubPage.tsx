import type { ReactNode } from 'react';

import { hrefFor } from '@stats47/data-configs/content/href';

import { Breadcrumbs, PageHeader, PageShell, PanelGrid } from '@/components/layout';

import { AREA_CHILD_PAGES, type AreaChildRoute } from '@/config/area-child-pages';

import { AreaPageNav } from './AreaPageNav';
import { RelatedAreas } from './RelatedAreas';


interface Props {
  areaCode: string;
  areaName: string;
  route: AreaChildRoute;
  title: string;
  description: ReactNode;
  children: ReactNode;
}

/** 県の子ページの共通の骨組み: パンくず → 題 → ページの行き来 → 本文 → 近くの県の同じページ */
export function AreaSubPage({ areaCode, areaName, route, title, description, children }: Props) {
  const label = AREA_CHILD_PAGES.find((page) => page.route === route)!.label;
  return (
    <PageShell>
      <Breadcrumbs
        items={[
          { label: 'ホーム', href: '/' },
          { label: '都道府県一覧', href: '/areas' },
          { label: areaName, href: hrefFor('area', { areaCode }) },
          { label },
        ]}
      />
      <PageHeader title={title} description={description} />
      <AreaPageNav areaCode={areaCode} areaName={areaName} current={route} />
      <PanelGrid>
        {children}
        <RelatedAreas areaCode={areaCode} route={route} />
      </PanelGrid>
    </PageShell>
  );
}
