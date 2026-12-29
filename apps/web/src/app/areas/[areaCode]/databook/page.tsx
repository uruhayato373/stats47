import { notFound } from 'next/navigation';

import { lookupArea } from '@stats47/area';
import { AREA_DATABOOK_TEMPLATE } from '@stats47/data-configs';
import { hrefFor } from '@stats47/data-configs/content/href';

import { LinkRowNav } from '@/components/navigation/StatisticsScopeNav';

import { AdRow, composeAdRows } from '@/features/ads';
import { AreaDatabookSection } from '@/features/area-databook';
import { AreaSubPage } from '@/features/area-profile';

import { AREA_DATABOOK_ROW_1, AREA_DATABOOK_ROW_2, AREA_DATABOOK_ROW_3 } from '@/lib/google-adsense';
import { generateOGMetadata } from '@/lib/metadata/og-generator';

import { AREA_DATABOOK_SECTION_KEYS } from '@/config/area-child-pages';
import { DEFAULT_OGP_IMAGE_PATH } from '@/config/site';

import type { Metadata } from 'next';

const SECTION_KEYS: readonly string[] = AREA_DATABOOK_SECTION_KEYS.databook;

const TOC_ITEMS = AREA_DATABOOK_TEMPLATE.sections
  .filter((section) => SECTION_KEYS.includes(section.sectionKey))
  .sort((a, b) => SECTION_KEYS.indexOf(a.sectionKey) - SECTION_KEYS.indexOf(b.sectionKey))
  .map((section) => ({ key: section.sectionKey, label: section.title, href: `#databook-${section.sectionKey}` }));

interface PageProps {
  params: Promise<{ areaCode: string }>;
}

/** オンデマンド ISR。空配列の理由は ranking/[rankingKey]/page.tsx (CF-CPU-ISR-01) */
export async function generateStaticParams(): Promise<Array<{ areaCode: string }>> {
  return [];
}

export const revalidate = 86400;

function resolveArea(areaCode: string) {
  const area = lookupArea(areaCode);
  return area?.areaType === 'prefecture' ? area : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { areaCode } = await params;
  const area = resolveArea(areaCode);
  if (!area) return {};
  const title = `${area.areaName}の統計データブック｜人口・経済・暮らしの全国順位一覧`;
  const description = `${area.areaName}の人口、県民所得、物価、病院や学校の数、気候、観光などの統計を、値・年・全国順位つきで1ページにまとめています。人口や所得の推移のグラフもあります。`;
  return {
    title,
    description,
    alternates: { canonical: hrefFor('area-databook', { areaCode }) },
    ...generateOGMetadata({ title, description, imageUrl: DEFAULT_OGP_IMAGE_PATH }),
  };
}

export default async function AreaDatabookPage({ params }: PageProps) {
  const { areaCode } = await params;
  const area = resolveArea(areaCode);
  if (!area) notFound();
  const { areaName } = area;

  // 広告の段 (2026-11-12 提案): 節の前に 3 段 (暮らし・気候・消費の前)。AdSense 1 つを本文の幅いっぱいに出す
  const [row1, row2, row3] = composeAdRows(
    [['adsense'], ['adsense'], ['adsense']],
    [AREA_DATABOOK_ROW_1, AREA_DATABOOK_ROW_2, AREA_DATABOOK_ROW_3],
    [],
  );
  const adRows = {
    'civic-living': row1.length > 0 && (
      <AdRow cells={row1} position="area-databook-row-1" trackingCategory={`area-${areaCode}`} wide />
    ),
    climate: row2.length > 0 && (
      <AdRow cells={row2} position="area-databook-row-2" trackingCategory={`area-${areaCode}`} wide />
    ),
    consumption: row3.length > 0 && (
      <AdRow cells={row3} position="area-databook-row-3" trackingCategory={`area-${areaCode}`} wide />
    ),
  };

  return (
    <AreaSubPage
      areaCode={areaCode}
      areaName={areaName}
      route="area-databook"
      title={`${areaName}の統計データブック`}
      description={`${areaName}の統計を分野ごとに、値・年・全国順位つきでまとめています。`}
    >
      <LinkRowNav label={`${areaName}のデータブックの目次`} items={TOC_ITEMS} wrap />
      <AreaDatabookSection
        areaCode={areaCode}
        areaName={areaName}
        sectionKeys={SECTION_KEYS}
        insertBefore={adRows}
      />
    </AreaSubPage>
  );
}
