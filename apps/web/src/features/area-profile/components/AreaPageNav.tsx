import { hrefFor } from '@stats47/data-configs/content/href';

import { LinkRowNav } from '@/components/navigation/StatisticsScopeNav';

import { AREA_CHILD_PAGES, type AreaChildRoute } from '@/config/area-child-pages';

interface Props {
  areaCode: string;
  areaName: string;
  current: 'area' | AreaChildRoute;
}

/** 県のページと子ページ (全国1位・特産品と食・データブック) を行き来するリンクの並び。どのページでも h1 の直後に置く */
export function AreaPageNav({ areaCode, areaName, current }: Props) {
  return (
    <LinkRowNav
      label={`${areaName}のページ`}
      surface="area_pages"
      className="mb-4"
      wrap
      items={[
        { key: 'area', label: '概要', href: hrefFor('area', { areaCode }), current: current === 'area' },
        ...AREA_CHILD_PAGES.map((page) => ({
          key: page.route,
          label: page.label,
          href: hrefFor(page.route, { areaCode }),
          current: current === page.route,
        })),
      ]}
    />
  );
}
