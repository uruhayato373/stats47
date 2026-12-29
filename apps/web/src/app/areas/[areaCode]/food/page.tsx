import { notFound } from 'next/navigation';

import { lookupArea, fetchPrefectures } from '@stats47/area';
import { AREA_EDITORIALS } from '@stats47/data-configs';
import { hrefFor } from '@stats47/data-configs/content/href';

import { RailLinksCard } from '@/components/rail';

import { AreaDatabookSection } from '@/features/area-databook';
import { AreaSubPage } from '@/features/area-profile';

import { generateOGMetadata } from '@/lib/metadata/og-generator';
import { UrlPolicy } from '@/lib/url-policy';

import { AREA_DATABOOK_SECTION_KEYS } from '@/config/area-child-pages';
import { DEFAULT_OGP_IMAGE_PATH } from '@/config/site';

import type { Metadata } from 'next';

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
  const names = (AREA_EDITORIALS[areaCode]?.specialties ?? []).slice(0, 5).map((item) => item.name);
  const title = `${area.areaName}の特産品・名物｜産地と農業・漁業の全国順位`;
  const description = `${area.areaName}の特産品${names.length > 0 ? `（${names.join('、')}など）` : ''}を産地と出典つきで紹介。米の収穫量、漁獲量、農業産出額、家計調査の品目別の支出も全国順位で見られます。`;
  return {
    title,
    description,
    alternates: { canonical: hrefFor('area-food', { areaCode }) },
    ...generateOGMetadata({ title, description, imageUrl: DEFAULT_OGP_IMAGE_PATH }),
  };
}

export default async function AreaFoodPage({ params }: PageProps) {
  const { areaCode } = await params;
  const area = resolveArea(areaCode);
  if (!area) notFound();
  const { areaName } = area;
  const romaji = fetchPrefectures().find((pref) => pref.prefCode === areaCode)?.romaji;
  const foodArticle = `${romaji}-food-culture`;

  return (
    <AreaSubPage
      areaCode={areaCode}
      areaName={areaName}
      route="area-food"
      title={`${areaName}の特産品と食`}
      description={`${areaName}の特産品を産地と出典つきで紹介し、農業・漁業の生産量と家計の食の支出を全国順位で示します。`}
    >
      <AreaDatabookSection
        areaCode={areaCode}
        areaName={areaName}
        sectionKeys={AREA_DATABOOK_SECTION_KEYS.food}
        fullDescriptions
      />
      <RailLinksCard
        title="あわせて読む"
        items={[
          ...(UrlPolicy.blog.isKnownPublished(foodArticle)
            ? [{ id: foodArticle, label: `${areaName}の食文化を家計調査で読む`, href: hrefFor('blog', { slug: foodArticle }) }]
            : []),
          { id: 'area-no1', label: `${areaName}の日本一・全国1位`, href: hrefFor('area-no1', { areaCode }) },
        ]}
        layout="list"
        trackingSurface="area_pages"
      />
    </AreaSubPage>
  );
}
